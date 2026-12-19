import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseImport } from '../src/features/admin/importer.js'
import { alertSchema } from '../src/features/alerts/model.js'
import { helpPointSchema } from '../src/features/help/model.js'
import { riskZoneSchema } from '../src/features/riskZones/model.js'
import { districtSchema, DEFAULT_DISTRICTS } from '../src/features/districts/model.js'
import { readJSONFile } from './helpers.js'

const ctx = { districts: DEFAULT_DISTRICTS.map(d => d.name) }

test('los archivos seed/ son válidos para su esquema (misma fuente que el modo demo)', () => {
  for (const [file, schema] of [['seed/alerts.json', alertSchema], ['seed/helpPoints.json', helpPointSchema], ['seed/riskZones.json', riskZoneSchema], ['seed/districts.json', districtSchema]]) {
    const res = parseImport(JSON.stringify(readJSONFile(file)), schema, ctx)
    assert.equal(res.errors.length, 0, `${file}: ${JSON.stringify(res.errors)}`)
    assert.ok(res.ok.length > 0)
  }
})

test('los datos de ejemplo están rotulados como demostración', () => {
  for (const a of readJSONFile('seed/alerts.json')) assert.equal(a.sourceType, 'demo')
  for (const f of ['seed/helpPoints.json', 'seed/riskZones.json', 'seed/districts.json']) for (const x of readJSONFile(f)) assert.equal(x.verification, 'demo')
  for (const h of readJSONFile('seed/helpPoints.json')) assert.ok(!h.phone && !h.schedule, 'sin teléfonos ni horarios inventados')
})

test('JSON inválido o vacío', () => {
  assert.ok(parseImport('{no', alertSchema, ctx).error)
  assert.ok(parseImport('[]', alertSchema, ctx).error)
  assert.ok(parseImport('{"a":1}', alertSchema, ctx).error)
})

test('errores por registro: id faltante, id repetido y campos inválidos', () => {
  const good = { id: 'a-1', title: 'T', level: 'alto', district: 'Trujillo', recommendation: 'R', active: true, sourceType: 'manual' }
  const res = parseImport(JSON.stringify([good, { ...good }, { ...good, id: undefined }, { ...good, id: 'a-3', level: 'extremo' }]), alertSchema, ctx)
  assert.equal(res.ok.length, 1)
  assert.equal(res.errors.length, 3)
  assert.match(res.errors[0].messages.join(), /repetido/)
  assert.match(res.errors[1].messages.join(), /id/)
  assert.match(res.errors[2].messages.join(), /level/)
})

test('un punto verificado necesita enlace de fuente', () => {
  const p = { id: 'p1', name: 'X', type: 'Punto de ayuda', address: 'Calle 1', district: 'Trujillo', verification: 'verificado', source: 'Municipalidad' }
  const res = parseImport(JSON.stringify([p]), helpPointSchema, ctx)
  assert.match(res.errors[0].messages.join(), /sourceUrl/)
})

test('DEFAULT_DISTRICTS coincide con seed/districts.json', () => {
  const seed = readJSONFile('seed/districts.json')
  assert.deepEqual(seed.map(d => [d.id, d.name, d.centerLat, d.centerLng]), DEFAULT_DISTRICTS.map(d => [d.id, d.name, d.centerLat, d.centerLng]))
})
