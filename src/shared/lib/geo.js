export const isLatitude = v => typeof v === 'number' && Number.isFinite(v) && v >= -90 && v <= 90
export const isLongitude = v => typeof v === 'number' && Number.isFinite(v) && v >= -180 && v <= 180
export const hasCoords = item => isLatitude(item?.latitude) && isLongitude(item?.longitude)

/** Enlace para abrir unas coordenadas en OpenStreetMap (sirve en móvil y escritorio). */
export const mapsLink = (lat, lng) =>
  `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`
