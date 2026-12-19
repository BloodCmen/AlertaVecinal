// Convierte los datos de cada colección en marcadores del mapa (lógica de presentación, sin React).
import { hasCoords } from '../../shared/lib/geo.js'
import { formatDate } from '../../shared/lib/format.js'
import { VERIFICATION_LABEL } from '../../shared/lib/verification.js'
import { REPORT_STATUS_LABEL } from '../reports/model.js'

export const LAYERS = [
  { key: 'report', label: 'Reportes ciudadanos' },
  { key: 'health', label: 'Centros de salud' },
  { key: 'help', label: 'Puntos de ayuda' },
  { key: 'zone', label: 'Zonas vulnerables' },
]

const sourceText = x => (x.source ? `Fuente: ${x.source}` : 'Fuente no registrada')

export function buildMarkers({ reports, help, zones }) {
  const out = []
  for (const r of reports) {
    if (!hasCoords(r)) continue
    out.push({
      id: 'r-' + r.id, kind: 'report', title: r.category, district: r.district, latitude: r.latitude, longitude: r.longitude,
      image: r.imageUrl,
      lines: [r.description, `Distrito: ${r.district}`, `Fecha: ${formatDate(r.createdAt)}`,
        `Estado: ${r.demo ? REPORT_STATUS_LABEL.demo : REPORT_STATUS_LABEL[r.status] || 'Sin estado'}`, 'Fuente: reporte ciudadano'],
    })
  }
  for (const h of help) {
    if (!hasCoords(h)) continue
    out.push({
      id: 'h-' + h.id, kind: h.type === 'Centro de salud' ? 'health' : 'help', title: h.name, district: h.district,
      latitude: h.latitude, longitude: h.longitude,
      lines: [h.type, h.address, `Distrito: ${h.district || 'no indicado'}`, `Verificación: ${VERIFICATION_LABEL[h.verification]}`, sourceText(h)],
    })
  }
  for (const z of zones) {
    if (!hasCoords(z)) continue
    out.push({
      id: 'z-' + z.id, kind: 'zone', title: z.name, district: z.district, latitude: z.latitude, longitude: z.longitude,
      radiusMeters: z.radiusMeters,
      lines: [z.description, `Distrito: ${z.district}`, `Fecha del dato: ${formatDate(z.recordedAt, 'no disponible')}`,
        `Verificación: ${VERIFICATION_LABEL[z.verification]}`, sourceText(z)],
    })
  }
  return out
}
