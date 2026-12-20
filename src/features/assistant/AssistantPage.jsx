import { useId, useState } from 'react'
import Icon from '../../shared/components/Icon.jsx'
import { FAQ } from './faq.js'
import { searchFaqMatches, isAssistantTopic, detectEmergency } from './search.js'
import { SOURCES } from '../prepare/content.js'
import { askPreventiveAssistant } from './ai.js'

function Answer({ item }) {
  return (
    <div className="bubble bubble-answer">
      <p>{item.answer}</p>
      <p className="sources">
        <Icon name="info" size={14} />
        <span>
          Respuesta revisada de preguntas frecuentes.{' '}
          {item.sources.length
            ? <>Fuente: {item.sources.map((k, i) => <span key={k}>{i > 0 && ' · '}<a href={SOURCES[k].url} target="_blank" rel="noopener noreferrer">{SOURCES[k].name}<span className="sr-only"> (se abre en otra pestaña)</span></a></span>)}</>
            : 'Guía de uso de AlertaVecinal.'}
        </span>
      </p>
    </div>
  )
}

function EmergencyNotice() {
  return (
    <div className="panel panel-danger" role="alert">
      <Icon name="phone" size={20} />
      <p><strong>Si hay una emergencia, llama ahora:</strong> Policía <a href="tel:105">105</a> · Bomberos <a href="tel:116">116</a> · SAMU <a href="tel:106">106</a>. Este asistente no puede enviar ayuda.</p>
    </div>
  )
}

const referenceKeys = [...new Set(FAQ.flatMap(item => item.sources))]

function GeneratedAnswer({ text, sourceKeys = referenceKeys }) {
  return (
    <div className="bubble bubble-answer">
      <p>{text}</p>
      <p className="sources">
        <Icon name="info" size={14} />
        <span>
          Respuesta generada con IA a partir de preguntas frecuentes revisadas; puede equivocarse y no reemplaza indicaciones oficiales.{' '}
          Referencias generales: {sourceKeys.map((key, i) => <span key={key}>{i > 0 && ' · '}<a href={SOURCES[key].url} target="_blank" rel="noopener noreferrer">{SOURCES[key].name}<span className="sr-only"> (se abre en otra pestaña)</span></a></span>)}.
        </span>
      </p>
    </div>
  )
}

export default function AssistantPage() {
  const [log, setLog] = useState([])
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)
  const id = useId()

  const ask = async (question, preset) => {
    const q = question.trim()
    if (!q || pending) return
    const key = Date.now() + Math.random()
    const ranked = preset ? [] : searchFaqMatches(q)
    const matches = preset ? [preset] : ranked.slice(0, 2).map(result => result.item)
    const directAnswer = preset || (ranked[0]?.score >= 5 ? ranked[0].item : null)
    const allowAi = ranked.length > 0 || isAssistantTopic(q)
    setLog(l => [...l, { q, matches: directAnswer ? [directAnswer] : matches, answer: '', loading: !directAnswer && allowAi, emergency: detectEmergency(q), key }])
    setText('')
    if (directAnswer || !allowAi) return

    setPending(true)
    try {
      // Solo enviamos a Gemini las referencias más relacionadas con la consulta.
      const references = ranked.length ? ranked.slice(0, 3).map(result => result.item) : FAQ
      const answer = await askPreventiveAssistant(q, references)
      const answerSources = [...new Set(references.flatMap(item => item.sources))]
      setLog(l => l.map(entry => entry.key === key ? { ...entry, answer, answerSources, loading: false } : entry))
    } catch (error) {
      const errorText = `${error?.code || ''} ${error?.message || ''}`
      const rateLimited = /429|resource.?exhausted|quota|too many requests/i.test(errorText)
      const unavailable = /503|unavailable|overloaded/i.test(errorText)
      if (import.meta.env.DEV) {
        console.warn('[AlertaVecinal] Firebase AI Logic falló:', { code: error?.code, message: error?.message })
      }
      const fallback = matches
      const failureMessage = rateLimited
        ? 'La IA alcanzó temporalmente su límite de solicitudes. No necesitas una clave propia de Gemini. Espera unos minutos y vuelve a intentar; mientras tanto, usa los temas frecuentes.'
        : unavailable
          ? 'La IA no está disponible en este momento. Espera un poco y vuelve a intentar; mientras tanto, usa los temas frecuentes.'
          : 'La IA no pudo responder en este momento. Mientras tanto, prueba una pregunta frecuente o consulta una fuente oficial.'
      setLog(l => l.map(entry => entry.key === key ? { ...entry, matches: fallback, failureMessage, loading: false } : entry))
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <h1 className="page-title">Asistente de orientación</h1>
      <p className="panel panel-info">
        <Icon name="info" size={18} />
        Asistente con IA para orientación preventiva, basado en preguntas frecuentes revisadas. Puede equivocarse: no diagnostica, no confirma alertas en tiempo real y sus respuestas no son indicaciones oficiales.
      </p>

      <div className="chat-log" role="log" aria-live="polite" aria-label="Conversación">
        {log.length === 0 && <p className="muted">Escribe tu duda o elige un tema.</p>}
        {log.map(entry => (
          <div key={entry.key} className="exchange" aria-busy={entry.loading}>
            <p className="bubble bubble-me">{entry.q}</p>
            {entry.emergency && <EmergencyNotice />}
            {entry.loading
              ? <p className="bubble bubble-answer" role="status">Estoy preparando una orientación…</p>
              : entry.answer
                ? <GeneratedAnswer text={entry.answer} sourceKeys={entry.answerSources} />
                : <>
                  {entry.failureMessage && <p className="bubble bubble-answer" role="status">{entry.failureMessage}</p>}
                  {entry.matches.length
                    ? entry.matches.map(m => <Answer key={m.id} item={m} />)
                    : <div className="bubble bubble-answer"><p>Prueba una pregunta sobre preparación, inundaciones, huaicos, evacuación, salud o reportes. Si hay peligro inmediato, llama a los servicios de emergencia.</p></div>}
                </>}
          </div>
        ))}
      </div>

      <form className="ask-form" onSubmit={e => { e.preventDefault(); ask(text) }}>
        <label htmlFor={`${id}-q`} className="sr-only">Escribe tu pregunta</label>
        <input id={`${id}-q`} type="search" placeholder="Ej.: ¿qué hago si se inunda mi casa?" value={text} onChange={e => setText(e.target.value)} maxLength={200} disabled={pending} />
        <button className="btn btn-primary" type="submit" disabled={pending || !text.trim()}><Icon name="search" size={18} />{pending ? 'Consultando…' : 'Preguntar'}</button>
      </form>

      <h2>Temas frecuentes</h2>
      <ul className="topic-list">
        {FAQ.map(item => <li key={item.id}><button type="button" className="topic" onClick={() => ask(item.question, item)}>{item.question}</button></li>)}
      </ul>
    </>
  )
}
