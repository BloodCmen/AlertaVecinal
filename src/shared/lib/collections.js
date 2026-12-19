// Acceso genérico a colecciones (lectura en tiempo real y escrituras de administración).
// Las pantallas no llaman a Firestore directamente: usan este módulo o los servicios de cada módulo.
import {
  collection, onSnapshot, query, where, doc, writeBatch, setDoc, addDoc, updateDoc, serverTimestamp, Timestamp,
} from 'firebase/firestore'
import { db } from './firebase.js'
import { toIso } from './format.js'

const DATE_FIELDS = ['createdAt', 'updatedAt', 'issuedAt', 'expiresAt', 'recordedAt', 'reviewedAt']

/** Convierte Timestamps de Firestore a ISO para que la interfaz trabaje con un solo formato. */
export function fromFirestore(snapshotDoc) {
  const data = snapshotDoc.data({ serverTimestamps: 'estimate' })
  const out = { ...data, id: snapshotDoc.id }
  for (const f of DATE_FIELDS) if (f in out) out[f] = toIso(out[f])
  return out
}

/** Convierte fechas ISO a Timestamp antes de escribir. */
export function toFirestore(data) {
  const out = { ...data }
  for (const f of DATE_FIELDS) {
    if (typeof out[f] === 'string' && out[f]) out[f] = Timestamp.fromDate(new Date(out[f]))
    if (out[f] === '') delete out[f]
  }
  return out
}

export function watchCollection(name, { whereEquals } = {}, onData, onError) {
  const ref = collection(db, name)
  const q = whereEquals ? query(ref, where(whereEquals[0], '==', whereEquals[1])) : ref
  return onSnapshot(q, snap => onData(snap.docs.map(fromFirestore)), onError)
}

/** Guarda con timeout: nunca se muestra éxito si Firestore no confirmó la escritura. */
export async function withTimeout(promise, ms = 15000) {
  let timer
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'deadline-exceeded' })), ms) })
  try { return await Promise.race([promise, timeout]) } finally { clearTimeout(timer) }
}

export async function saveRecord(name, id, data) {
  const payload = { ...toFirestore(data), updatedAt: serverTimestamp() }
  if (id) return withTimeout(setDoc(doc(db, name, id), payload, { merge: true }))
  return withTimeout(addDoc(collection(db, name), { ...payload, createdAt: serverTimestamp() }))
}

export async function patchRecord(name, id, data) {
  return withTimeout(updateDoc(doc(db, name, id), toFirestore(data)))
}

/** Importación en lotes seguros (máx. 400 escrituras por lote) con IDs estables. */
export async function importRecords(name, records, onProgress) {
  const SIZE = 400
  let saved = 0
  for (let i = 0; i < records.length; i += SIZE) {
    const batch = writeBatch(db)
    for (const { id, value } of records.slice(i, i + SIZE)) {
      batch.set(doc(db, name, id), { ...toFirestore(value), updatedAt: serverTimestamp() }, { merge: true })
    }
    await withTimeout(batch.commit(), 30000)
    saved += Math.min(SIZE, records.length - i)
    onProgress?.(saved)
  }
  return saved
}
