// Rutas con hash (#/ruta). Funcionan en cualquier hosting estático sin configuración extra.
export const ROUTES = [
  { path: '/', label: 'Inicio', icon: 'home' },
  { path: '/mapa', label: 'Mapa', icon: 'map' },
  { path: '/reportar', label: 'Reportar', icon: 'report' },
  { path: '/preparacion', label: 'Preparación', icon: 'backpack' },
  { path: '/asistente', label: 'Asistente', icon: 'chat' },
  { path: '/salud', label: 'Salud y ayuda', icon: 'health' },
]
export const ADMIN_PATH = '/admin' // fuera de la navegación pública (no es una medida de seguridad)

const KNOWN = new Set([...ROUTES.map(r => r.path), ADMIN_PATH])
const LEGACY = { '#admin': ADMIN_PATH }

/** Convierte location.hash en una ruta conocida o null (404). */
export function parseHash(hash) {
  if (!hash || hash === '#' || hash === '#/') return '/'
  if (LEGACY[hash]) return LEGACY[hash]
  const path = hash.replace(/^#/, '').split('?')[0].replace(/\/+$/, '') || '/'
  return KNOWN.has(path) ? path : null
}

export const href = path => '#' + path
