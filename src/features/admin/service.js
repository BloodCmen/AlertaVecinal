// Operaciones del panel. Los permisos reales los imponen las reglas de Firestore.
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../../shared/lib/firebase.js'
import { watchCollection, saveRecord, patchRecord, importRecords, withTimeout } from '../../shared/lib/collections.js'

export const watchAuth = cb => onAuthStateChanged(auth, cb)
export const login = (email, password) => withTimeout(signInWithEmailAndPassword(auth, email, password))
export const logout = () => signOut(auth)

/**
 * Un usuario es administrador si existe el documento admins/{uid} (creado desde la consola)
 * o si tiene el custom claim admin=true. Si no se puede comprobar, se niega el acceso.
 */
export async function checkAdmin(user) {
  try {
    const token = await user.getIdTokenResult()
    if (token.claims.admin === true) return true
    const snap = await withTimeout(getDoc(doc(db, 'admins', user.uid)))
    return snap.exists()
  } catch {
    return false
  }
}

/** El administrador ve todos los reportes (pendientes, publicados y rechazados). */
export const watchAllReports = (onData, onError) => watchCollection('reports', {}, onData, onError)

export const moderateReport = (id, status, reviewNote = '') =>
  patchRecord('reports', id, { status, reviewNote: reviewNote.slice(0, 300), reviewedAt: serverTimestamp() })

export const saveEntity = (collectionName, id, value) => saveRecord(collectionName, id, value)
export const importEntities = (collectionName, records, onProgress) => importRecords(collectionName, records, onProgress)
