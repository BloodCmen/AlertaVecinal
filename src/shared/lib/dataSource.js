// Fuente de datos única: Firestore si está configurado; si no, MODO DEMO con los archivos seed/*.json.
import { isDemo } from './firebase.js'
import { watchCollection } from './collections.js'
import { readJSON, writeJSON } from './storage.js'
import alertsSeed from '../../../seed/alerts.json'
import helpSeed from '../../../seed/helpPoints.json'
import zonesSeed from '../../../seed/riskZones.json'
import districtsSeed from '../../../seed/districts.json'
import { DEMO_REPORTS } from '../../demo/reports.js'

const LOCAL_REPORTS = 'av-demo-reports'
const DEMO = { alerts: alertsSeed, helpPoints: helpSeed, riskZones: zonesSeed, districts: districtsSeed }
const localListeners = new Set()

export const localReports = () => {
  const list = readJSON(LOCAL_REPORTS, [])
  return Array.isArray(list) ? list : []
}

/** Solo modo demo: el reporte queda en este navegador, pendiente de revisión. */
export function saveLocalReport(report) {
  const item = { ...report, id: 'local-' + Date.now(), createdAt: new Date().toISOString(), localOnly: true }
  if (!writeJSON(LOCAL_REPORTS, [item, ...localReports()])) throw Object.assign(new Error('No se pudo guardar en este navegador'), { code: 'storage' })
  localListeners.forEach(f => f())
  return item
}

/**
 * Suscribe a una colección. scope 'public' en reportes = solo publicados
 * (las reglas de Firestore exigen ese filtro a quien no es administrador).
 */
export function subscribe(name, { scope } = {}, onData, onError) {
  if (isDemo) {
    const send = () => {
      if (name === 'reports') onData([...localReports(), ...DEMO_REPORTS])
      else onData(DEMO[name] ? DEMO[name].map(x => ({ ...x })) : [])
    }
    // Asíncrono para imitar la carga real y no romper el orden de renderizado.
    const t = setTimeout(send, 0)
    localListeners.add(send)
    return () => { clearTimeout(t); localListeners.delete(send) }
  }
  const opts = name === 'reports' && scope === 'public' ? { whereEquals: ['status', 'publicado'] } : {}
  return watchCollection(name, opts, onData, onError)
}
