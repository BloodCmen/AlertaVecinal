import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai'
import { app, appCheckEnabled } from '../../shared/lib/firebase.js'
import { normalizeText } from '../../shared/lib/format.js'
import { FAQ } from './faq.js'

const MODEL_NAME = import.meta.env.VITE_GEMINI_MODEL || 'gemini-4-hydrogen'

let model
const answerCache = new Map()

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

function isTemporaryServiceError(error) {
  const details = `${error?.code || ''} ${error?.message || ''}`
  return /503|service unavailable|overloaded/i.test(details)
}

function getAssistantModel() {
  if (!app) throw new Error('Firebase no está configurado.')
  if (!appCheckEnabled) throw new Error('App Check no está configurado para esta app.')
  if (!model) {
    const ai = getAI(app, { backend: new GoogleAIBackend() })
    model = getGenerativeModel(ai, {
      model: MODEL_NAME,
      systemInstruction: [
        'Eres el asistente preventivo de Alerta Vecinal, una app comunitaria de Trujillo, Perú.',
        'Responde en español claro, breve y práctico (máximo 4 frases).',
        'Usa únicamente la información de referencia que acompaña la pregunta.',
        'No inventes alertas, rutas, teléfonos, direcciones, centros de ayuda ni instrucciones oficiales.',
        'Si la referencia no alcanza, dilo claramente y recomienda consultar a Defensa Civil, la municipalidad o la fuente oficial pertinente.',
        'No diagnostiques ni prescribas medicamentos. Ante peligro inmediato, recomienda llamar a los servicios de emergencia.',
        'No afirmes que enviaste ayuda ni que verificaste una situación en tiempo real.',
      ].join(' '),
      generationConfig: { maxOutputTokens: 300 },
    })
  }
  return model
}

export async function askPreventiveAssistant(question, selectedReferences = FAQ) {
  const cacheKey = `${normalizeText(question)}|${selectedReferences.map(item => item.id).join(',')}`
  if (answerCache.has(cacheKey)) return answerCache.get(cacheKey)

  const references = selectedReferences.map(({ question: title, answer }) => `Pregunta: ${title}\nOrientación revisada: ${answer}`).join('\n\n')
  const prompt = `Material de referencia revisado:\n${references}\n\nConsulta de la persona: ${question}\n\nContesta usando solamente el material anterior. Si no contiene una respuesta suficiente, dilo.`
  let result
  try {
    result = await getAssistantModel().generateContent(prompt)
  } catch (error) {
    // El 429 indica límite/cuota y no se reintenta; un 503 puede ser una caída breve.
    if (!isTemporaryServiceError(error)) throw error
    await wait(900)
    result = await getAssistantModel().generateContent(prompt)
  }
  const answer = result.response.text().trim()
  if (!answer) throw new Error('La IA no devolvió una respuesta.')
  answerCache.set(cacheKey, answer)
  if (answerCache.size > 30) answerCache.delete(answerCache.keys().next().value)
  return answer
}
