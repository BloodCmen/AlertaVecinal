// Inicialización única de Firebase. Si faltan variables, la app funciona en MODO DEMO.
// Nunca se imprimen valores de configuración en consola.
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check'

const env = import.meta.env
const REQUIRED = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID']

export const missingFirebaseVars = REQUIRED.filter(k => !env[k])

let app = null
export let db = null
export let auth = null
export let initError = null
export let appCheckEnabled = false

if (missingFirebaseVars.length === 0) {
  try {
    app = initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    })
    // App Check es opcional: solo se activa si el equipo configuró una clave de reCAPTCHA v3.
    if (env.VITE_FIREBASE_APPCHECK_SITE_KEY) {
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(env.VITE_FIREBASE_APPCHECK_SITE_KEY),
        isTokenAutoRefreshEnabled: true,
      })
      appCheckEnabled = true
    }
    db = getFirestore(app)
    auth = getAuth(app)
  } catch (error) {
    initError = error
    db = null
    auth = null
    if (import.meta.env.DEV) console.warn('[AlertaVecinal] Firebase no se pudo inicializar:', error?.code || error?.message)
  }
}

export const isDemo = !db
