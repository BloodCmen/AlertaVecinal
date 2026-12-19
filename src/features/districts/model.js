// Distritos: única fuente de verdad para selector, mapa, formularios, importador y reglas.
// Los encuadres de mapa son APROXIMADOS y de DEMOSTRACIÓN: no representan límites ni centroides oficiales.
import { VERIFICATION, normalizeVerification } from '../../shared/lib/verification.js'

export const DEFAULT_DISTRICTS = [
  { id: 'trujillo', name: 'Trujillo', centerLat: -8.1116, centerLng: -79.0288, zoom: 14, verification: 'demo', source: 'Encuadre aproximado de demostración' },
  { id: 'el-porvenir', name: 'El Porvenir', centerLat: -8.078, centerLng: -79.005, zoom: 14, verification: 'demo', source: 'Encuadre aproximado de demostración' },
  { id: 'la-esperanza', name: 'La Esperanza', centerLat: -8.077, centerLng: -79.045, zoom: 14, verification: 'demo', source: 'Encuadre aproximado de demostración' },
  { id: 'victor-larco', name: 'Víctor Larco Herrera', centerLat: -8.135, centerLng: -79.05, zoom: 14, verification: 'demo', source: 'Encuadre aproximado de demostración' },
]

/** Vista general cuando se eligen "todos los distritos" (aproximada, demostración). */
export const REGION_VIEW = { center: [-8.105, -79.03], zoom: 12 }

/** Nombres antiguos usados en datos previos → nombre actual. */
export const DISTRICT_ALIASES = { 'Víctor Larco': 'Víctor Larco Herrera' }
export const canonicalDistrict = name => DISTRICT_ALIASES[name] || name

export const districtSchema = {
  name: 'districts',
  title: 'Distritos',
  fields: {
    name: { label: 'Nombre', type: 'text', required: true, max: 60 },
    centerLat: { label: 'Latitud del encuadre', type: 'number', required: true, min: -90, max: 90 },
    centerLng: { label: 'Longitud del encuadre', type: 'number', required: true, min: -180, max: 180 },
    zoom: { label: 'Zoom', type: 'number', required: true, min: 5, max: 18, default: 14 },
    verification: { label: 'Estado de verificación', type: 'select', options: VERIFICATION, required: true, default: 'sin verificar' },
    source: { label: 'Fuente de los datos cartográficos', type: 'text', required: true, max: 200 },
    sourceUrl: { label: 'Enlace de la fuente', type: 'url' },
  },
  check: v => (v.verification === 'verificado' && !v.sourceUrl ? { sourceUrl: 'Para marcar como verificado, registra el enlace de la fuente' } : null),
}

export const districtNames = list => list.map(d => d.name)

export const normalizeDistrict = d => ({ ...d, verification: normalizeVerification(d) })
