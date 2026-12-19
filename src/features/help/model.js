// Puntos de salud y ayuda.
import { VERIFICATION, normalizeVerification } from '../../shared/lib/verification.js'
import { normalizeText } from '../../shared/lib/format.js'
import { canonicalDistrict } from '../districts/model.js'

export const HELP_TYPES = ['Centro de salud', 'Punto de ayuda']

export const helpPointSchema = {
  name: 'helpPoints',
  title: 'Centros de salud y puntos de ayuda',
  fields: {
    name: { label: 'Nombre', type: 'text', required: true, max: 120 },
    type: { label: 'Tipo', type: 'select', options: HELP_TYPES, required: true },
    address: { label: 'Dirección o referencia', type: 'text', required: true, max: 200 },
    district: { label: 'Distrito', type: 'select', options: ctx => ctx.districts || [], required: true },
    latitude: { label: 'Latitud', type: 'number', min: -90, max: 90 },
    longitude: { label: 'Longitud', type: 'number', min: -180, max: 180 },
    phone: { label: 'Teléfono (solo si está validado)', type: 'text', max: 40 },
    schedule: { label: 'Horario (solo si está validado)', type: 'text', max: 120 },
    verification: { label: 'Estado de verificación', type: 'select', options: VERIFICATION, required: true, default: 'sin verificar' },
    source: { label: 'Fuente del dato', type: 'text', required: true, max: 200 },
    sourceUrl: { label: 'Enlace de la fuente', type: 'url' },
  },
  check: v => {
    const e = {}
    if ((v.latitude === undefined) !== (v.longitude === undefined)) e.longitude = 'Indica latitud y longitud juntas'
    if (v.verification === 'verificado' && !v.sourceUrl) e.sourceUrl = 'Para marcar como verificado, registra el enlace de la fuente'
    return e
  },
}

/** Teléfono y horario solo se muestran si el punto está verificado y el dato existe. */
export const showContact = h => h.verification === 'verificado'

/** Compatibilidad: datos antiguos sin distrito (se deduce de la dirección) y con verified true/false. */
export function normalizeHelpPoint(h, districts = []) {
  let district = h.district ? canonicalDistrict(h.district) : ''
  if (!district) {
    const addr = normalizeText(h.address)
    district = districts.find(d => addr.includes(normalizeText(d))) ||
      (addr.includes('victor larco') ? 'Víctor Larco Herrera' : '')
  }
  return { ...h, district, verification: normalizeVerification(h) }
}
