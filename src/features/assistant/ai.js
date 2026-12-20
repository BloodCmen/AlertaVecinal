import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai'
import { app, appCheckEnabled } from '../../shared/lib/firebase.js'
import { FAQ } from './faq.js'

const MODEL_NAME = import.meta.env.VITE_GEMINI_MODEL || 'gemini-4-hydrogen'

let model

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

export async function askPreventiveAssistant(question) {
  const references = FAQ.map(({ question: title, answer }) => `Pregunta: ${title}\nOrientación revisada: ${answer}`).join('\n\n')
  const prompt = `Material de referencia revisado:\n${references}\n\nConsulta de la persona: ${question}\n\nContesta usando solamente el material anterior. Si no contiene una respuesta suficiente, dilo.`
  const result = await getAssistantModel().generateContent(prompt)
  const answer = result.response.text().trim()
  if (!answer) throw new Error('La IA no devolvió una respuesta.')
  return answer
}
