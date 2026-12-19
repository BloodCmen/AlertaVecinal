// Importación JSON validada: se guarda solo si TODOS los registros son válidos.
import { validateRecord } from '../../shared/lib/schema.js'

export const ID_RE = /^[A-Za-z0-9][\w-]{0,59}$/
export const MAX_IMPORT = 2000

/**
 * @returns {{ error: string }} o {{ ok: {id, value}[], errors: {index, id, messages}[] }}
 */
export function parseImport(text, schema, ctx = {}) {
  let data
  try { data = JSON.parse(text) } catch (e) { return { error: `El texto no es un JSON válido (${e.message}).` } }
  if (!Array.isArray(data) || data.length === 0) return { error: 'Debe ser una lista [ ... ] con al menos un registro.' }
  if (data.length > MAX_IMPORT) return { error: `Máximo ${MAX_IMPORT} registros por importación.` }
  const ok = []
  const errors = []
  const seen = new Set()
  data.forEach((raw, index) => {
    const messages = []
    const id = raw && typeof raw === 'object' ? raw.id : undefined
    if (typeof id !== 'string' || !ID_RE.test(id)) messages.push('id: obligatorio, estable y solo con letras, números, guiones o guion bajo (máx. 60)')
    else if (seen.has(id)) messages.push(`id: "${id}" está repetido en el archivo`)
    else seen.add(id)
    const result = validateRecord(schema, raw, ctx)
    for (const [field, msg] of Object.entries(result.errors)) messages.push(field === '_' ? msg : `${field}: ${msg}`)
    if (messages.length) errors.push({ index: index + 1, id: typeof id === 'string' ? id : '', messages })
    else ok.push({ id, value: result.value })
  })
  return { ok, errors }
}
