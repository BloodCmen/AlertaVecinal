// Envío de reportes. La interfaz no llama a Firestore ni a Cloudinary directamente.
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db, isDemo } from '../../shared/lib/firebase.js'
import { withTimeout } from '../../shared/lib/collections.js'
import { saveLocalReport } from '../../shared/lib/dataSource.js'
import { readJSON, writeJSON } from '../../shared/lib/storage.js'
import { buildReportDoc, validateReport } from './model.js'
import { uploadPhoto } from './cloudinary.js'

const COOLDOWN_KEY = 'av-last-report'
export const COOLDOWN_MS = 60 * 1000

/** Espera entre envíos en este navegador. Es una ayuda contra envíos repetidos, NO una protección antispam. */
export function cooldownLeft(now = Date.now()) {
  const last = Number(readJSON(COOLDOWN_KEY, 0)) || 0
  return Math.max(0, last + COOLDOWN_MS - now)
}

export async function submitReport(input, file, districts) {
  const errors = validateReport(input, districts)
  if (Object.keys(errors).length) throw Object.assign(new Error('Revisa los campos marcados.'), { code: 'validation', fields: errors })

  let imageUrl = ''
  let photoWarning = null
  if (file) {
    try {
      imageUrl = await uploadPhoto(file)
    } catch (error) {
      // La foto es opcional: si falla, el reporte se envía sin ella y se avisa.
      photoWarning = error.message
    }
  }

  const docData = buildReportDoc(input, imageUrl)
  if (isDemo) {
    saveLocalReport(docData)
  } else {
    await withTimeout(addDoc(collection(db, 'reports'), { ...docData, createdAt: serverTimestamp() }))
  }
  writeJSON(COOLDOWN_KEY, Date.now())
  return { photoWarning, withPhoto: Boolean(imageUrl) }
}
