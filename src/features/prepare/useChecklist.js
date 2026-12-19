import { useState } from 'react'
import { readJSON, writeJSON } from '../../shared/lib/storage.js'
import { CHECKLIST } from './content.js'

const KEY = 'av-checklist-v2'
const LEGACY_KEY = 'av-check' // versión anterior guardaba los textos

function load() {
  const saved = readJSON(KEY, null)
  if (Array.isArray(saved)) return saved
  const legacy = readJSON(LEGACY_KEY, [])
  if (!Array.isArray(legacy)) return []
  const LEGACY_LABELS = { 'Agua potable': 'agua', 'Alimentos no perecibles': 'alimentos', 'Linterna y pilas': 'linterna', 'Botiquín y medicamentos personales': 'botiquin', 'Documentos protegidos': 'documentos', 'Contactos de emergencia': 'contactos', 'Ruta de evacuación familiar': 'plan' }
  return legacy.map(l => LEGACY_LABELS[l]).filter(Boolean)
}

/** Progreso guardado en este navegador (localStorage). No se sincroniza entre dispositivos. */
export function useChecklist() {
  const [done, setDone] = useState(load)
  const [saved, setSaved] = useState(true)
  const toggle = id => {
    const next = done.includes(id) ? done.filter(x => x !== id) : [...done, id]
    setDone(next)
    setSaved(writeJSON(KEY, next))
  }
  const count = CHECKLIST.filter(i => done.includes(i.id)).length
  return { done, toggle, count, total: CHECKLIST.length, saved }
}
