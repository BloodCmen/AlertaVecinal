// Validación declarativa compartida por formularios del panel, importador JSON y pruebas.
// Cada campo: { label, type, required, max, min, options, help }
// type: text | textarea | select | number | boolean | url | datetime
import { toDate } from './format.js'

const URL_RE = /^https:\/\/[^\s]+$/i

export function validateField(field, value, ctx = {}) {
  const empty = value === undefined || value === null || value === ''
  if (empty) return field.required ? 'Campo obligatorio' : null
  switch (field.type) {
    case 'text':
    case 'textarea':
      if (typeof value !== 'string' || !value.trim()) return 'Debe ser texto'
      if (field.max && value.length > field.max) return `Máximo ${field.max} caracteres`
      if (field.minLength && value.trim().length < field.minLength) return `Mínimo ${field.minLength} caracteres`
      return null
    case 'select': {
      const options = typeof field.options === 'function' ? field.options(ctx) : field.options
      return options.includes(value) ? null : `Valor no permitido (usa: ${options.join(', ')})`
    }
    case 'number':
      if (typeof value !== 'number' || !Number.isFinite(value)) return 'Debe ser un número'
      if (field.min !== undefined && value < field.min) return `Mínimo ${field.min}`
      if (field.max !== undefined && value > field.max) return `Máximo ${field.max}`
      return null
    case 'boolean':
      return typeof value === 'boolean' ? null : 'Debe ser true o false'
    case 'url':
      if (typeof value !== 'string' || !URL_RE.test(value)) return 'Debe ser un enlace https://'
      if (value.length > (field.max || 500)) return 'Enlace demasiado largo'
      return null
    case 'datetime':
      return toDate(value) ? null : 'Fecha no válida (usa formato ISO, p. ej. 2026-01-15T08:00)'
    default:
      return 'Tipo de campo desconocido'
  }
}

/**
 * Valida un registro completo. Devuelve { ok, value, errors } donde value contiene
 * solo los campos del esquema (los campos desconocidos se rechazan).
 */
export function validateRecord(schema, input, ctx = {}) {
  const errors = {}
  const value = {}
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, value, errors: { _: 'El registro debe ser un objeto { ... }' } }
  }
  const unknown = Object.keys(input).filter(k => k !== 'id' && !(k in schema.fields))
  if (unknown.length) errors._ = `Campos no permitidos: ${unknown.join(', ')}`
  for (const [name, field] of Object.entries(schema.fields)) {
    const raw = input[name] === undefined ? field.default : input[name]
    const error = validateField(field, raw, ctx)
    if (error) errors[name] = error
    else if (raw !== undefined && raw !== '') value[name] = raw
    else if (field.type === 'boolean') value[name] = false
    else if (field.type !== 'datetime' && field.type !== 'number') value[name] = ''
    // números y fechas vacíos se omiten (las reglas exigen el tipo correcto si el campo existe)
  }
  if (schema.check) Object.assign(errors, schema.check(value, ctx) || {})
  return { ok: Object.keys(errors).length === 0, value, errors }
}
