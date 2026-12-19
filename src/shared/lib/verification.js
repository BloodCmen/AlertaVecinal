// Estado de verificación común a puntos de ayuda, zonas y distritos.
export const VERIFICATION = ['demo', 'sin verificar', 'verificado']

export const VERIFICATION_LABEL = {
  demo: 'Dato de demostración (ficticio)',
  'sin verificar': 'Sin verificar',
  verificado: 'Marcado como verificado por administración',
}

/** Compatibilidad con datos antiguos que usaban verified: true/false o source: 'demo'. */
export function normalizeVerification(item) {
  if (VERIFICATION.includes(item?.verification)) return item.verification
  if (item?.source === 'demo' || item?.demo === true) return 'demo'
  if (item?.verified === true) return 'verificado'
  return 'sin verificar'
}
