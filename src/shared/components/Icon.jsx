// Iconos SVG propios (sin dependencias). Decorativos por defecto: ocultos a lectores de pantalla.
const PATHS = {
  home: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  report: 'M4 10v4a1 1 0 001 1h2l5 4V5L7 9H5a1 1 0 00-1 1zM16 9a4 4 0 010 6M19 6a8 8 0 010 12',
  backpack: 'M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M5 11a4 4 0 014-4h6a4 4 0 014 4v9H5v-9zM9 14h6',
  chat: 'M4 5h16v11H9l-5 4V5zM8 9h8M8 12h5',
  health: 'M12 21s-7-4.5-9-9.5C1.6 7.6 4.3 4 7.8 4c1.8 0 3.2 1 4.2 2.3C13 5 14.4 4 16.2 4c3.5 0 6.2 3.6 4.8 7.5C19 16.5 12 21 12 21zM12 9v6M9 12h6',
  alert: 'M12 3l10 18H2L12 3zM12 10v5M12 18h.01',
  info: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 11v6M12 7h.01',
  check: 'M5 12l5 5L20 7',
  pin: 'M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  locate: 'M12 2v3M12 19v3M2 12h3M19 12h3M12 17a5 5 0 100-10 5 5 0 000 10z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z',
  phone: 'M5 4h4l2 5-3 2a11 11 0 005 5l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 6a2 2 0 012-2z',
  refresh: 'M20 11a8 8 0 10-2.3 5.7M20 4v7h-7',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5',
  wave: 'M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M12 3v7M9 7l3 3 3-3',
  close: 'M6 6l12 12M18 6L6 18',
  logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
}

export default function Icon({ name, size = 20, label, className }) {
  return (
    <svg className={'icon ' + (className || '')} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden={label ? undefined : 'true'} role={label ? 'img' : undefined} aria-label={label} focusable="false">
      <path d={PATHS[name] || PATHS.info} />
    </svg>
  )
}
