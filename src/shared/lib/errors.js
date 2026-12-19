// Traduce errores técnicos (Firebase, red, Cloudinary) a mensajes comprensibles.
// kind: permisos | conexion | configuracion | carga | validacion
export function describeError(error) {
  const code = error?.code || ''
  if (code.includes('permission-denied') || code.includes('unauthenticated')) {
    return { kind: 'permisos', message: 'No tienes permiso para esta acción o las reglas de Firestore no están publicadas.', code }
  }
  if (code.includes('unavailable') || code.includes('deadline-exceeded') || error?.message === 'timeout' || error?.name === 'TimeoutError' || error?.name === 'AbortError' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return { kind: 'conexion', message: 'No hay conexión con el servidor. Revisa tu internet e inténtalo otra vez.', code: code || 'timeout' }
  }
  if (code.includes('failed-precondition') || code.includes('invalid-api-key') || code.includes('configuration') || code === 'config') {
    return { kind: 'configuracion', message: 'La configuración del servicio está incompleta.', code }
  }
  if (code === 'validation') return { kind: 'validacion', message: error.message, code }
  return { kind: 'carga', message: error?.userMessage || 'Ocurrió un problema al procesar la información.', code: code || 'desconocido' }
}

/** Registra detalles solo en desarrollo, sin datos sensibles. */
export function logDev(context, error) {
  if (import.meta.env?.DEV) console.warn(`[AlertaVecinal] ${context}:`, error?.code || error?.message || error)
}
