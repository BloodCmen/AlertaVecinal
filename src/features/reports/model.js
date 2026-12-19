// Reportes ciudadanos: categorías, estados de moderación y validación del formulario.
import { isLatitude, isLongitude } from '../../shared/lib/geo.js'
import { canonicalDistrict } from '../districts/model.js'

export const CATEGORIES = [
  'Inundación',
  'Huaico o deslizamiento',
  'Calle o carretera bloqueada',
  'Daño en vivienda o infraestructura',
  'Necesidad de atención médica o medicamentos',
  'Otro incidente',
]

export const REPORT_STATUS = ['pendiente', 'publicado', 'rechazado']
export const REPORT_STATUS_LABEL = {
  pendiente: 'Pendiente de revisión',
  publicado: 'Publicado tras revisión',
  rechazado: 'Rechazado',
  demo: 'Ejemplo de demostración',
}

export const DESCRIPTION_MIN = 10
export const DESCRIPTION_MAX = 300
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024

/** Datos antiguos usaban 'sin verificar' (equivale a pendiente). */
export function normalizeReport(r) {
  const status = r.status === 'sin verificar' ? 'pendiente' : r.status
  return { ...r, district: canonicalDistrict(r.district), status }
}

export function validateReport(input, districts) {
  const errors = {}
  if (!CATEGORIES.includes(input.category)) errors.category = 'Elige una categoría'
  const text = (input.description || '').trim()
  if (text.length < DESCRIPTION_MIN) errors.description = `Describe lo que ocurre (mínimo ${DESCRIPTION_MIN} caracteres)`
  else if (text.length > DESCRIPTION_MAX) errors.description = `Máximo ${DESCRIPTION_MAX} caracteres`
  if (!districts.includes(input.district)) errors.district = 'Elige un distrito de la lista'
  if (!isLatitude(input.latitude) || !isLongitude(input.longitude)) errors.location = 'Marca el lugar en el mapa o usa tu ubicación'
  return errors
}

export function validatePhoto(file) {
  if (!file) return null
  if (!PHOTO_TYPES.includes(file.type)) return 'La foto debe ser JPG, PNG o WebP'
  if (file.size > PHOTO_MAX_BYTES) return 'La foto supera los 5 MB'
  return null
}

/** Construye el documento exacto que aceptan las reglas de Firestore (sin campos extra). */
export function buildReportDoc(input, imageUrl = '') {
  return {
    category: input.category,
    description: input.description.trim(),
    district: input.district,
    latitude: Number(input.latitude),
    longitude: Number(input.longitude),
    imageUrl,
    status: 'pendiente',
  }
}
