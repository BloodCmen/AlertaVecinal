import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateReport, validatePhoto, buildReportDoc, normalizeReport, CATEGORIES } from '../src/features/reports/model.js'

const districts = ['Trujillo', 'El Porvenir']
const ok = { category: CATEGORIES[0], description: 'Agua acumulada en la esquina', district: 'Trujillo', latitude: -8.11, longitude: -79.02 }

test('reporte válido sin foto', () => {
  assert.deepEqual(validateReport(ok, districts), {})
})

test('rechaza categoría, descripción corta, distrito y coordenadas inválidas', () => {
  const e = validateReport({ category: 'x', description: 'corta', district: 'Lima', latitude: 120, longitude: NaN }, districts)
  assert.ok(e.category && e.description && e.district && e.location)
})

test('valida tipo y tamaño de la foto', () => {
  assert.equal(validatePhoto(null), null)
  assert.equal(validatePhoto({ type: 'image/png', size: 1000 }), null)
  assert.ok(validatePhoto({ type: 'image/gif', size: 1000 }))
  assert.ok(validatePhoto({ type: 'image/jpeg', size: 6 * 1024 * 1024 }))
})

test('el documento nace pendiente y solo con los campos permitidos', () => {
  const doc = buildReportDoc({ ...ok, description: '  texto con espacios  ' })
  assert.equal(doc.status, 'pendiente')
  assert.equal(doc.description, 'texto con espacios')
  assert.deepEqual(Object.keys(doc).sort(), ['category', 'description', 'district', 'imageUrl', 'latitude', 'longitude', 'status'])
})

test('datos antiguos "sin verificar" se tratan como pendientes', () => {
  assert.equal(normalizeReport({ status: 'sin verificar' }).status, 'pendiente')
  assert.equal(normalizeReport({ district: 'Víctor Larco' }).district, 'Víctor Larco Herrera')
})
