// Verificación ligera: las listas de firestore.rules coinciden con los modelos de la app.
// (No reemplaza probar las reglas en el emulador de Firebase: ver README.)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readText } from './helpers.js'
import { CATEGORIES, buildReportDoc } from '../src/features/reports/model.js'
import { LEVELS, SOURCE_TYPES, alertSchema } from '../src/features/alerts/model.js'
import { HELP_TYPES, helpPointSchema } from '../src/features/help/model.js'
import { riskZoneSchema } from '../src/features/riskZones/model.js'
import { districtSchema } from '../src/features/districts/model.js'
import { VERIFICATION } from '../src/shared/lib/verification.js'

const rules = readText('firestore.rules')
const listAfter = marker => {
  const start = rules.indexOf(marker)
  assert.ok(start >= 0, `no se encontró ${marker}`)
  const open = rules.indexOf('[', start)
  const close = rules.indexOf(']', open)
  return [...rules.slice(open, close).matchAll(/'([^']+)'/g)].map(m => m[1])
}
const keysOf = fn => listAfter(`function ${fn}(d) {`)

test('categorías de reportes iguales en reglas y app', () => {
  assert.deepEqual(listAfter('d.category in').sort(), [...CATEGORIES].sort())
})

test('campos del reporte iguales en reglas y app', () => {
  const doc = buildReportDoc({ category: CATEGORIES[0], description: 'texto suficiente', district: 'Trujillo', latitude: 1, longitude: 1 })
  assert.deepEqual(listAfter('let fields =').sort(), [...Object.keys(doc), 'createdAt'].sort())
})

test('niveles, procedencias, tipos y verificación iguales', () => {
  assert.deepEqual(listAfter("d.level in").sort(), [...LEVELS].sort())
  assert.deepEqual(listAfter("d.sourceType in").sort(), [...SOURCE_TYPES].sort())
  assert.deepEqual(listAfter("d.type in").sort(), [...HELP_TYPES].sort())
  assert.deepEqual(listAfter('function verification(v)').sort(), [...VERIFICATION].sort())
})

test('cada campo de los esquemas está permitido por las reglas', () => {
  for (const [fn, schema] of [['validAlert', alertSchema], ['validHelpPoint', helpPointSchema], ['validZone', riskZoneSchema], ['validDistrict', districtSchema]]) {
    const allowed = keysOf(fn)
    for (const f of Object.keys(schema.fields)) assert.ok(allowed.includes(f), `${fn} no permite ${f}`)
  }
})

test('denegación por defecto presente', () => {
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/)
})
