// Estado compartido: distritos, distrito elegido y colecciones públicas.
// Todas las pantallas usan los mismos distritos y los mismos datos normalizados.
import { createContext, useContext, useMemo, useState } from 'react'
import { useCollection } from '../shared/hooks/useCollection.js'
import { readJSON, writeJSON } from '../shared/lib/storage.js'
import { DEFAULT_DISTRICTS, normalizeDistrict, canonicalDistrict } from '../features/districts/model.js'
import { normalizeAlert } from '../features/alerts/model.js'
import { normalizeReport } from '../features/reports/model.js'
import { normalizeHelpPoint } from '../features/help/model.js'
import { normalizeZone } from '../features/riskZones/model.js'

const AppDataContext = createContext(null)
export const ALL = 'todos'

export function AppDataProvider({ children }) {
  const districtsData = useCollection('districts', {}, normalizeDistrict)
  // Si la colección está vacía o no se pudo leer, se usan los distritos por defecto (demostración).
  const districts = districtsData.status === 'ready' && districtsData.items.length ? districtsData.items : DEFAULT_DISTRICTS
  const names = useMemo(() => districts.map(d => d.name), [districts])

  const [selected, setSelected] = useState(() => canonicalDistrict(readJSON('av-district', DEFAULT_DISTRICTS[0].name)))
  const district = selected === ALL || names.includes(selected) ? selected : names[0]
  const setDistrict = d => { setSelected(d); writeJSON('av-district', d) }

  const alerts = useCollection('alerts', {}, normalizeAlert)
  const reports = useCollection('reports', { scope: 'public' }, normalizeReport)
  const rawHelp = useCollection('helpPoints')
  const zones = useCollection('riskZones', {}, normalizeZone)
  const help = useMemo(() => ({ ...rawHelp, items: rawHelp.items.map(h => normalizeHelpPoint(h, names)) }), [rawHelp, names])

  const value = { districts, districtNames: names, district, setDistrict, alerts, reports, help, zones }
  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData debe usarse dentro de AppDataProvider')
  return ctx
}

/** Filtra por el distrito elegido (o devuelve todo si se eligió "todos"). */
export const inDistrict = (items, district) => (district === ALL ? items : items.filter(x => x.district === district))
