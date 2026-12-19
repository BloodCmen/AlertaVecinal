// Carga de fotos a Cloudinary con preset SIN firma (sin secretos en el cliente).
// Las restricciones reales (formatos, tamaño, carpeta) deben configurarse en el preset: ver README.
import { validatePhoto } from './model.js'

const env = import.meta.env
export const cloudinaryConfigured = Boolean(env.VITE_CLOUDINARY_CLOUD_NAME && env.VITE_CLOUDINARY_UPLOAD_PRESET)

export async function uploadPhoto(file) {
  if (!cloudinaryConfigured) throw Object.assign(new Error('La carga de fotos no está configurada.'), { code: 'config' })
  const invalid = validatePhoto(file)
  if (invalid) throw Object.assign(new Error(invalid), { code: 'validation' })
  const body = new FormData()
  body.append('file', file)
  body.append('upload_preset', env.VITE_CLOUDINARY_UPLOAD_PRESET)
  let res
  try {
    res = await fetch(`https://api.cloudinary.com/v1_1/${env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body, signal: AbortSignal.timeout(25000) })
  } catch (error) {
    throw Object.assign(new Error('No se pudo conectar con el servicio de fotos.'), { code: 'unavailable', cause: error })
  }
  if (!res.ok) throw Object.assign(new Error('El servicio de fotos rechazó la imagen.'), { code: `cloudinary-${res.status}` })
  const data = await res.json()
  // Solo se guarda la URL segura que devuelve Cloudinary.
  if (typeof data.secure_url !== 'string' || !data.secure_url.startsWith('https://res.cloudinary.com/')) {
    throw Object.assign(new Error('Respuesta inesperada del servicio de fotos.'), { code: 'cloudinary-response' })
  }
  return data.secure_url
}
