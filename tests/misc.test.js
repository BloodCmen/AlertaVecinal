import { test } from 'node:test'
import assert from 'node:assert/strict'
import { searchFaq, detectEmergency } from '../src/features/assistant/search.js'
import { FAQ } from '../src/features/assistant/faq.js'
import { SOURCES } from '../src/features/prepare/content.js'
import { normalizeHelpPoint, showContact } from '../src/features/help/model.js'
import { parseHash } from '../src/app/routes.js'
import { buildMarkers } from '../src/features/map/layers.js'

test('asistente: búsqueda por palabras clave sin tildes', () => {
  assert.equal(searchFaq('¿Qué hago si se inunda mi casa?')[0].id, 'inundacion')
  assert.equal(searchFaq('huaico en la quebrada')[0].id, 'huaico')
  assert.equal(searchFaq('xyzzy').length, 0)
})

test('asistente: detecta posibles emergencias', () => {
  assert.equal(detectEmergency('hay una persona atrapada'), true)
  assert.equal(detectEmergency('qué llevo en la mochila'), false)
})

test('cada fuente citada en el FAQ existe', () => {
  for (const item of FAQ) for (const k of item.sources) assert.ok(SOURCES[k], `${item.id}: fuente ${k}`)
})

test('puntos antiguos: distrito desde la dirección y verified → verification', () => {
  const h = normalizeHelpPoint({ name: 'A', address: 'Ubicación ficticia, El Porvenir', verified: true }, ['Trujillo', 'El Porvenir'])
  assert.equal(h.district, 'El Porvenir')
  assert.equal(h.verification, 'verificado')
  assert.equal(showContact({ verification: 'sin verificar' }), false)
})

test('rutas: conocidas, legado y 404', () => {
  assert.equal(parseHash(''), '/')
  assert.equal(parseHash('#/mapa'), '/mapa')
  assert.equal(parseHash('#admin'), '/admin')
  assert.equal(parseHash('#/no-existe'), null)
})

test('mapa: ignora coordenadas inválidas y conserva el distrito', () => {
  const m = buildMarkers({ reports: [{ id: 1, category: 'X', district: 'Trujillo', latitude: 'a', longitude: 1 }], help: [{ id: 2, name: 'H', type: 'Centro de salud', district: 'Trujillo', latitude: -8, longitude: -79, verification: 'demo' }], zones: [] })
  assert.equal(m.length, 1)
  assert.equal(m[0].kind, 'health')
  assert.equal(m[0].district, 'Trujillo')
})

test('asistente: no agrega respuestas por una palabra suelta', () => {
  const r = searchFaq('¿qué hago si se inunda mi casa?')
  assert.equal(r.length, 1)
})
