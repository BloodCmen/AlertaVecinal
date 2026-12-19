// Zonas vulnerables: punto de referencia (y radio opcional) con fuente y estado de verificación.
import { VERIFICATION, normalizeVerification } from '../../shared/lib/verification.js'
import { canonicalDistrict } from '../districts/model.js'

export const riskZoneSchema = {
  name: 'riskZones',
  title: 'Zonas vulnerables',
  fields: {
    name: { label: 'Nombre', type: 'text', required: true, max: 120 },
    description: { label: 'Descripción del peligro', type: 'textarea', required: true, max: 500 },
    district: { label: 'Distrito', type: 'select', options: ctx => ctx.districts || [], required: true },
    latitude: { label: 'Latitud del punto de referencia', type: 'number', required: true, min: -90, max: 90 },
    longitude: { label: 'Longitud del punto de referencia', type: 'number', required: true, min: -180, max: 180 },
    radiusMeters: { label: 'Radio aproximado (m), solo si la fuente lo indica', type: 'number', min: 10, max: 5000 },
    recordedAt: { label: 'Fecha del dato', type: 'datetime' },
    verification: { label: 'Estado de verificación', type: 'select', options: VERIFICATION, required: true, default: 'sin verificar' },
    source: { label: 'Fuente', type: 'text', required: true, max: 200 },
    sourceUrl: { label: 'Enlace de la fuente', type: 'url' },
  },
  check: v => (v.verification === 'verificado' && !v.sourceUrl ? { sourceUrl: 'Para marcar como verificado, registra el enlace de la fuente' } : null),
}

export const normalizeZone = z => ({ ...z, district: canonicalDistrict(z.district || ''), verification: normalizeVerification(z) })
