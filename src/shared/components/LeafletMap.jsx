// Mapa Leaflet + OpenStreetMap reutilizable (Mapa de riesgos y formulario de reporte).
// Seguridad: el contenido de los popups se inserta con textContent (nunca como HTML).
import { useEffect, useRef } from 'react'
import L from 'leaflet'

// Cada capa tiene forma propia además de color (no depender solo del color).
export const KIND_STYLE = {
  report: { label: 'Reporte ciudadano', shape: 'triangle' },
  health: { label: 'Centro de salud', shape: 'cross' },
  help: { label: 'Punto de ayuda', shape: 'square' },
  zone: { label: 'Zona vulnerable', shape: 'diamond' },
  picked: { label: 'Ubicación elegida', shape: 'pin' },
}

const SHAPES = {
  triangle: '<path d="M12 3l9 16H3z"/>',
  cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  square: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
  diamond: '<path d="M12 2l10 10-10 10L2 12z"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6" fill="#fff"/>',
}

function icon(kind, selected) {
  const shape = SHAPES[KIND_STYLE[kind]?.shape || 'square']
  return L.divIcon({
    className: `mk mk-${kind}${selected ? ' mk-selected' : ''}`,
    html: `<svg viewBox="0 0 24 24" aria-hidden="true">${shape}</svg>`,
    iconSize: [30, 30],
    iconAnchor: kind === 'picked' ? [15, 30] : [15, 15],
    popupAnchor: [0, -12],
  })
}

function popupContent(m) {
  const box = document.createElement('div')
  box.className = 'map-popup'
  const kind = box.appendChild(document.createElement('p'))
  kind.className = 'popup-kind'
  kind.textContent = KIND_STYLE[m.kind]?.label || ''
  const title = box.appendChild(document.createElement('p'))
  title.className = 'popup-title'
  title.textContent = m.title || ''
  for (const line of m.lines || []) if (line) box.appendChild(document.createElement('p')).textContent = line
  if (typeof m.image === 'string' && m.image.startsWith('https://res.cloudinary.com/')) {
    Object.assign(box.appendChild(document.createElement('img')), { src: m.image, alt: 'Foto enviada con el reporte', width: 200, loading: 'lazy' })
  }
  return box
}

export default function LeafletMap({ markers = [], fallbackView, focusKey, selectedId, onSelect, onPick, picked, label = 'Mapa' }) {
  const el = useRef(null)
  const map = useRef(null)
  const layer = useRef(null)
  const refs = useRef(new Map())
  const handlers = useRef({ onPick, onSelect })
  handlers.current = { onPick, onSelect }

  useEffect(() => {
    const m = L.map(el.current, { scrollWheelZoom: false, tap: true })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>',
    }).addTo(m)
    layer.current = L.layerGroup().addTo(m)
    m.on('click', e => handlers.current.onPick?.(e.latlng.wrap()))
    const view = fallbackView || { center: [-8.105, -79.03], zoom: 12 }
    m.setView(view.center, view.zoom)
    map.current = m
    const resize = () => m.invalidateSize()
    window.addEventListener('resize', resize)
    return () => { window.removeEventListener('resize', resize); m.remove() }
    // El mapa se crea una sola vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Dibuja marcadores
  useEffect(() => {
    const group = layer.current
    group.clearLayers()
    refs.current.clear()
    for (const m of markers) {
      if (m.radiusMeters) L.circle([m.latitude, m.longitude], { radius: m.radiusMeters, className: 'zone-area', interactive: false }).addTo(group)
      const marker = L.marker([m.latitude, m.longitude], { icon: icon(m.kind, m.id === selectedId), title: m.title, alt: `${KIND_STYLE[m.kind]?.label}: ${m.title}`, keyboard: true })
        .bindPopup(popupContent(m))
        .on('click', () => handlers.current.onSelect?.(m.id))
        .addTo(group)
      refs.current.set(m.id, marker)
    }
    if (picked) L.marker([picked.lat, picked.lng], { icon: icon('picked'), title: 'Ubicación elegida', keyboard: false }).addTo(group)
  }, [markers, picked, selectedId])

  // Encuadra cuando cambia el distrito (focusKey): primero los datos, si no hay, el encuadre de demostración.
  useEffect(() => {
    const m = map.current
    if (!m) return
    const pts = markers.map(x => [x.latitude, x.longitude])
    if (pts.length > 1) m.fitBounds(pts, { padding: [36, 36], maxZoom: 15 })
    else if (pts.length === 1) m.setView(pts[0], 15)
    else if (fallbackView) m.setView(fallbackView.center, fallbackView.zoom)
    // Solo al cambiar el foco, no en cada actualización de datos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey])

  // Abre la ficha del punto seleccionado desde la lista
  useEffect(() => {
    const marker = selectedId && refs.current.get(selectedId)
    if (marker) { map.current.setView(marker.getLatLng(), Math.max(map.current.getZoom(), 15)); marker.openPopup() }
  }, [selectedId])

  return <div ref={el} className="map" role="region" aria-label={label} />
}
