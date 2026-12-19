// Utilidades de formato y fechas (sin dependencias de React ni Firebase: se pueden probar con node --test).

export function toDate(value) {
  if (!value) return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  if (typeof value?.toDate === 'function') return value.toDate()
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(value, fallback = 'Fecha no disponible') {
  const d = toDate(value)
  return d ? d.toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' }) : fallback
}

/** Convierte a ISO (o '' si no hay fecha válida). */
export function toIso(value) {
  const d = toDate(value)
  return d ? d.toISOString() : ''
}

/** Quita tildes y pasa a minúsculas, para búsquedas y comparaciones. */
export function normalizeText(text) {
  return String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}
