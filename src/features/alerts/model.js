// Alertas: modelo, validación, vigencia y orden. Sin React ni Firebase (se prueba con node --test).
import { toDate } from '../../shared/lib/format.js'
import { canonicalDistrict } from '../districts/model.js'

export const LEVELS = ['alto', 'moderado', 'bajo']
export const LEVEL_RANK = { alto: 0, moderado: 1, bajo: 2 }
export const LEVEL_LABEL = { alto: 'Nivel alto', moderado: 'Nivel moderado', bajo: 'Nivel bajo' }
export const SOURCE_TYPES = ['oficial', 'manual', 'demo']

export const alertSchema = {
  name: 'alerts',
  title: 'Alertas',
  fields: {
    title: { label: 'Título', type: 'text', required: true, max: 120 },
    description: { label: 'Descripción', type: 'textarea', max: 500 },
    level: { label: 'Nivel', type: 'select', options: LEVELS, required: true },
    district: { label: 'Distrito', type: 'select', options: ctx => ctx.districts || [], required: true },
    recommendation: { label: 'Recomendación', type: 'textarea', required: true, max: 500 },
    active: { label: 'Publicada como vigente', type: 'boolean', default: true },
    sourceType: { label: 'Procedencia', type: 'select', options: SOURCE_TYPES, required: true, default: 'manual',
      help: 'oficial: copiada de un aviso de una autoridad (exige fuente y enlace). manual: ingresada por el equipo. demo: ejemplo ficticio.' },
    sourceName: { label: 'Fuente (institución o documento)', type: 'text', max: 150 },
    sourceUrl: { label: 'Enlace de la fuente', type: 'url' },
    issuedAt: { label: 'Fecha de emisión', type: 'datetime' },
    expiresAt: { label: 'Vigente hasta', type: 'datetime' },
  },
  check: v => {
    const e = {}
    if (v.sourceType === 'oficial') {
      if (!v.sourceName) e.sourceName = 'Una alerta oficial debe indicar la fuente'
      if (!v.sourceUrl) e.sourceUrl = 'Una alerta oficial debe incluir el enlace al aviso original'
      if (!v.issuedAt) e.issuedAt = 'Una alerta oficial debe indicar su fecha de emisión'
    }
    const from = toDate(v.issuedAt), to = toDate(v.expiresAt)
    if (from && to && to <= from) e.expiresAt = 'Debe ser posterior a la fecha de emisión'
    return e
  },
}

/** Normaliza documentos antiguos (campo source) y nuevos (sourceType). */
export function normalizeAlert(a) {
  const sourceType = SOURCE_TYPES.includes(a.sourceType) ? a.sourceType : SOURCE_TYPES.includes(a.source) ? a.source : null
  return { ...a, district: canonicalDistrict(a.district), sourceType, issuedAt: a.issuedAt || a.createdAt || '' }
}

/** 'activa' | 'vencida' | 'finalizada'. Una alerta vencida nunca se muestra como activa. */
export function alertStatus(a, now = new Date()) {
  if (a.active !== true) return 'finalizada'
  const until = toDate(a.expiresAt)
  if (until && until <= now) return 'vencida'
  return 'activa'
}

export const STATUS_LABEL = { activa: 'Vigente', vencida: 'Vencida', finalizada: 'Finalizada' }

/** Describe la procedencia sin afirmar verificaciones que no existen. */
export function describeSource(a) {
  switch (a.sourceType) {
    case 'oficial':
      return a.sourceUrl && a.sourceName
        ? { kind: 'oficial', label: `Fuente declarada: ${a.sourceName}`, note: 'Copiada de un aviso oficial. No fue verificada automáticamente: revisa el enlace original.' }
        : { kind: 'incompleta', label: 'Marcada como oficial, sin fuente registrada', note: 'Trátala como no verificada.' }
    case 'manual':
      return { kind: 'manual', label: a.sourceName ? `Ingreso manual · ${a.sourceName}` : 'Ingreso manual del equipo', note: 'Sin verificación oficial.' }
    case 'demo':
      return { kind: 'demo', label: 'Ejemplo de demostración', note: 'No es una alerta real.' }
    default:
      return { kind: 'desconocida', label: 'Procedencia no indicada', note: 'Sin verificación oficial.' }
  }
}

/** Vigentes primero; luego mayor nivel; luego más recientes. */
export function sortAlerts(list, now = new Date()) {
  const rankStatus = { activa: 0, vencida: 1, finalizada: 2 }
  return [...list].sort((a, b) =>
    rankStatus[alertStatus(a, now)] - rankStatus[alertStatus(b, now)] ||
    (LEVEL_RANK[a.level] ?? 9) - (LEVEL_RANK[b.level] ?? 9) ||
    (toDate(b.issuedAt)?.getTime() ?? 0) - (toDate(a.issuedAt)?.getTime() ?? 0))
}
