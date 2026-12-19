import { useId, useState } from 'react'
import Icon from '../../shared/components/Icon.jsx'
import { FAQ } from './faq.js'
import { searchFaq, detectEmergency } from './search.js'
import { SOURCES } from '../prepare/content.js'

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

export default function AssistantPage() {
  const [log, setLog] = useState([])
  const [text, setText] = useState('')
  const id = useId()

  const ask = (question, preset) => {
    const q = question.trim()
    if (!q) return
    const matches = preset ? [preset] : searchFaq(q)
    setLog(l => [...l, { q, matches: matches.slice(0, 2), emergency: detectEmergency(q), key: Date.now() + Math.random() }])
    setText('')
  }

  return (
    <>
      <h1 className="page-title">Asistente de orientación</h1>
      <p className="panel panel-info">
        <Icon name="info" size={18} />
        Orientación automatizada basada en preguntas frecuentes revisadas. No es inteligencia artificial generativa, no diagnostica enfermedades y sus respuestas no son indicaciones oficiales.
      </p>

      <div className="chat-log" role="log" aria-live="polite" aria-label="Conversación">
        {log.length === 0 && <p className="muted">Escribe tu duda o elige un tema.</p>}
        {log.map(entry => (
          <div key={entry.key} className="exchange">
            <p className="bubble bubble-me">{entry.q}</p>
            {entry.emergency && <EmergencyNotice />}
            {entry.matches.length
              ? entry.matches.map(m => <Answer key={m.id} item={m} />)
              : <div className="bubble bubble-answer"><p>No tengo una respuesta revisada para esa pregunta. Prueba con otras palabras o elige un tema de la lista. Para indicaciones oficiales, consulta a Defensa Civil o a SENAMHI.</p></div>}
          </div>
        ))}
      </div>

      <form className="ask-form" onSubmit={e => { e.preventDefault(); ask(text) }}>
        <label htmlFor={`${id}-q`} className="sr-only">Escribe tu pregunta</label>
        <input id={`${id}-q`} type="search" placeholder="Ej.: ¿qué hago si se inunda mi casa?" value={text} onChange={e => setText(e.target.value)} maxLength={200} />
        <button className="btn btn-primary" type="submit"><Icon name="search" size={18} />Preguntar</button>
      </form>

      <h2>Temas frecuentes</h2>
      <ul className="topic-list">
        {FAQ.map(item => <li key={item.id}><button type="button" className="topic" onClick={() => ask(item.question, item)}>{item.question}</button></li>)}
      </ul>
    </>
  )
}
