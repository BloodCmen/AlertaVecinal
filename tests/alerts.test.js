import { test } from 'node:test'
import assert from 'node:assert/strict'
import { alertSchema, alertStatus, sortAlerts, describeSource, normalizeAlert } from '../src/features/alerts/model.js'
import { validateRecord } from '../src/shared/lib/schema.js'

const NOW = new Date('2026-03-01T12:00:00Z')
const ctx = { districts: ['Trujillo', 'El Porvenir'] }
const base = { title: 'Lluvias', level: 'moderado', district: 'Trujillo', recommendation: 'Protege tus documentos.', active: true, sourceType: 'manual' }

test('una alerta vencida no aparece como activa', () => {
  assert.equal(alertStatus({ ...base, expiresAt: '2026-02-28T00:00:00Z' }, NOW), 'vencida')
  assert.equal(alertStatus({ ...base, expiresAt: '2026-03-02T00:00:00Z' }, NOW), 'activa')
  assert.equal(alertStatus({ ...base, active: false }, NOW), 'finalizada')
  assert.equal(alertStatus({ ...base }, NOW), 'activa', 'sin fecha de vencimiento sigue vigente si está activa')
})

test('orden: vigentes primero, luego nivel y fecha', () => {
  const list = [
    { id: 'vencida-alta', ...base, level: 'alto', expiresAt: '2026-01-01T00:00:00Z' },
    { id: 'baja', ...base, level: 'bajo', issuedAt: '2026-02-20T00:00:00Z' },
    { id: 'alta', ...base, level: 'alto', issuedAt: '2026-02-01T00:00:00Z' },
    { id: 'moderada-nueva', ...base, issuedAt: '2026-02-25T00:00:00Z' },
    { id: 'moderada-vieja', ...base, issuedAt: '2026-02-10T00:00:00Z' },
  ]
  assert.deepEqual(sortAlerts(list, NOW).map(a => a.id), ['alta', 'moderada-nueva', 'moderada-vieja', 'baja', 'vencida-alta'])
})

test('una alerta oficial exige fuente, enlace y fecha de emisión', () => {
  const r = validateRecord(alertSchema, { ...base, sourceType: 'oficial' }, ctx)
  assert.equal(r.ok, false)
  assert.ok(r.errors.sourceName && r.errors.sourceUrl && r.errors.issuedAt)
  const ok = validateRecord(alertSchema, { ...base, sourceType: 'oficial', sourceName: 'SENAMHI', sourceUrl: 'https://www.senamhi.gob.pe/aviso', issuedAt: '2026-02-01T08:00:00Z' }, ctx)
  assert.equal(ok.ok, true, JSON.stringify(ok.errors))
})

test('escribir "oficial" sin fuente no se presenta como oficial', () => {
  assert.equal(describeSource({ sourceType: 'oficial' }).kind, 'incompleta')
  assert.equal(describeSource({}).kind, 'desconocida')
  assert.equal(describeSource(normalizeAlert({ source: 'demo' })).kind, 'demo', 'compatibilidad con el campo antiguo source')
})

test('vigencia debe ser posterior a la emisión, y distrito válido', () => {
  const r = validateRecord(alertSchema, { ...base, district: 'Lima', issuedAt: '2026-02-02T00:00:00Z', expiresAt: '2026-02-01T00:00:00Z' }, ctx)
  assert.ok(r.errors.expiresAt)
  assert.ok(r.errors.district)
})

test('campos desconocidos se rechazan', () => {
  assert.ok(validateRecord(alertSchema, { ...base, hack: 1 }, ctx).errors._)
})
