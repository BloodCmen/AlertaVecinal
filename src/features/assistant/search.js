// Búsqueda por palabras clave sobre las preguntas frecuentes (sin IA, sin red).
import { normalizeText } from '../../shared/lib/format.js'
import { FAQ, EMERGENCY_WORDS } from './faq.js'

const STOP = new Set(['que', 'como', 'donde', 'cuando', 'hago', 'debo', 'una', 'uno', 'los', 'las', 'del', 'por', 'para', 'con', 'mis', 'mi', 'hay', 'esta', 'este', 'puedo', 'hacer', 'si'])
const TOPIC_TERMS = ['fenomeno del nino', 'lluvia', 'llueve', 'lluvioso', 'precipitacion', 'inundacion', 'huaico', 'quebrada', 'evacuacion', 'evacuar', 'mochila', 'emergencia', 'prevencion', 'riesgo', 'salud', 'medicina', 'medicamento', 'albergue', 'refugio', 'alerta', 'senamhi', 'indeci', 'reporte', 'reportar', 'agua contaminada', 'punto de encuentro']

export function detectEmergency(text) {
  const t = normalizeText(text)
  return EMERGENCY_WORDS.some(w => t.includes(normalizeText(w)))
}

/** Devuelve las preguntas y su puntaje para decidir cuándo basta una respuesta revisada. */
export function searchFaqMatches(text, faq = FAQ) {
  const t = normalizeText(text)
  const tokens = t.split(/[^a-zñ0-9]+/).filter(w => w.length > 2 && !STOP.has(w))
  if (!tokens.length) return []
  return faq
    .map(item => {
      const keys = item.keywords.map(normalizeText)
      const question = normalizeText(item.question)
      let score = 0
      for (const k of keys) if (t.includes(k)) score += 3
      for (const w of tokens) {
        if (keys.some(k => k.startsWith(w) || w.startsWith(k))) score += 2
        else if (question.includes(w)) score += 1
      }
      return { item, score }
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    // Solo respuestas cercanas a la mejor coincidencia (evita respuestas por una palabra suelta)
    .filter((x, _, list) => x.score >= list[0].score * 0.6)
}

/** Devuelve las preguntas ordenadas por coincidencia (solo las que tienen puntaje > 0). */
export const searchFaq = (text, faq = FAQ) => searchFaqMatches(text, faq).map(x => x.item)

/** Limita Gemini al propósito preventivo de la app cuando la búsqueda FAQ no encontró tema. */
export const isAssistantTopic = text => {
  const normalized = normalizeText(text)
  return TOPIC_TERMS.some(term => normalized.includes(normalizeText(term)))
}
