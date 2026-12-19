import Icon from '../../shared/components/Icon.jsx'
import { CHECKLIST, GUIDES, SOURCES } from './content.js'
import { useChecklist } from './useChecklist.js'

export default function PreparePage() {
  const { done, toggle, count, total, saved } = useChecklist()
  const pct = Math.round((count / total) * 100)
  return (
    <>
      <h1 className="page-title">Preparación familiar</h1>

      <section className="checklist" aria-labelledby="mochila">
        <h2 id="mochila">Mi mochila para emergencias</h2>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count} aria-label="Avance del checklist">
          <span style={{ width: pct + '%' }} />
        </div>
        <p aria-live="polite"><strong>{count} de {total}</strong> listos</p>
        <ul>
          {CHECKLIST.map(item => (
            <li key={item.id}>
              <label className="check">
                <input type="checkbox" checked={done.includes(item.id)} onChange={() => toggle(item.id)} />
                <span>{item.label}</span>
              </label>
            </li>
          ))}
        </ul>
        <p className="hint">
          {saved
            ? 'Tu avance se guarda solo en este navegador y en este dispositivo. No se sincroniza con otros equipos.'
            : 'Este navegador no permite guardar el avance (por ejemplo, en modo privado). Se perderá al cerrar la página.'}
        </p>
      </section>

      {GUIDES.map(g => (
        <section className={`guide guide-${g.id}`} key={g.id} aria-labelledby={`guia-${g.id}`}>
          <h2 id={`guia-${g.id}`}><span className="guide-step">{g.title}</span> {g.subtitle}</h2>
          <ul>{g.items.map(x => <li key={x}>{x}</li>)}</ul>
          <p className="sources">
            <Icon name="info" size={16} />
            <span>Fuentes de referencia:{' '}
              {g.sources.map((k, i) => (
                <span key={k}>{i > 0 && ' · '}<a href={SOURCES[k].url} target="_blank" rel="noopener noreferrer">{SOURCES[k].name}<span className="sr-only"> (se abre en otra pestaña)</span></a></span>
              ))}
            </span>
          </p>
        </section>
      ))}

      <p className="panel panel-info"><Icon name="info" size={18} />Estas recomendaciones son generales. No reemplazan las indicaciones de Defensa Civil, de los servicios de emergencia ni del personal de salud.</p>
    </>
  )
}
