import { useId, useState } from 'react'
import { ErrorPanel } from '../../shared/components/States.jsx'
import { describeError, logDev } from '../../shared/lib/errors.js'
import { parseImport } from './importer.js'
import { importEntities } from './service.js'
import alertsSeed from '../../../seed/alerts.json'
import helpSeed from '../../../seed/helpPoints.json'
import zonesSeed from '../../../seed/riskZones.json'
import districtsSeed from '../../../seed/districts.json'

const SEEDS = { alerts: alertsSeed, helpPoints: helpSeed, riskZones: zonesSeed, districts: districtsSeed }

export default function ImportPanel({ schemas, ctx }) {
  const [name, setName] = useState('alerts')
  const [text, setText] = useState('')
  const [state, setState] = useState({ status: 'idle' })
  const id = useId()
  const schema = schemas[name]
  const result = text.trim() ? parseImport(text, schema, ctx) : null
  const canSave = result?.ok?.length > 0 && result.errors.length === 0 && state.status !== 'saving'

  async function save() {
    setState({ status: 'saving', saved: 0 })
    try {
      const total = await importEntities(name, result.ok, saved => setState({ status: 'saving', saved }))
      setState({ status: 'done', message: `Se guardaron ${total} registros en ${name}. Firestore confirmó todos los lotes.` })
      setText('')
    } catch (error) {
      logDev('importación', error)
      setState({ status: 'error', error: { ...describeError(error), message: describeError(error).message + ' Si una parte se guardó, reimportar el mismo archivo no duplica registros (usa los mismos id).' } })
    }
  }

  return (
    <section>
      <h3>Importar JSON</h3>
      <p>Pega una lista JSON o sube un archivo. Cada registro necesita un <code>id</code> estable: volver a importarlo actualiza el registro en lugar de duplicarlo. Solo se guarda si <strong>todos</strong> los registros son válidos.</p>
      <div className="field">
        <label htmlFor={`${id}-col`}>Colección</label>
        <select id={`${id}-col`} value={name} onChange={e => { setName(e.target.value); setText(''); setState({ status: 'idle' }) }}>
          {Object.values(schemas).map(s => <option key={s.name} value={s.name}>{s.title} ({s.name})</option>)}
        </select>
      </div>
      <p className="hint">Campos: {Object.keys(schema.fields).join(', ')}. Distritos válidos: {ctx.districts.join(', ')}.</p>
      <div className="actions">
        <button type="button" className="btn btn-quiet" onClick={() => setText(JSON.stringify(SEEDS[name], null, 2))}>Cargar ejemplo DEMO (ficticio)</button>
        <label className="btn btn-quiet file-btn">Subir archivo .json
          <input type="file" accept=".json,application/json" className="sr-only" onChange={async e => { const f = e.target.files?.[0]; if (f) setText(await f.text()); e.target.value = '' }} />
        </label>
      </div>
      <div className="field">
        <label htmlFor={`${id}-json`}>JSON</label>
        <textarea id={`${id}-json`} rows={12} className="mono" value={text} onChange={e => { setText(e.target.value); setState({ status: 'idle' }) }} />
      </div>
      <div aria-live="polite">
        {result?.error && <p className="panel panel-error">{result.error}</p>}
        {result?.ok && <p className={'panel ' + (result.errors.length ? 'panel-warn' : 'panel-ok')}>{result.ok.length} registros válidos, {result.errors.length} con errores.{result.errors.length > 0 && ' Corrige todos los errores para poder guardar.'}</p>}
      </div>
      {result?.errors?.length > 0 && (
        <ol className="import-errors">
          {result.errors.map(e => <li key={e.index}><strong>Registro #{e.index}{e.id && ` (${e.id})`}:</strong> {e.messages.join('; ')}</li>)}
        </ol>
      )}
      <button type="button" className="btn btn-primary" disabled={!canSave} onClick={save}>
        {state.status === 'saving' ? `Guardando… (${state.saved} de ${result?.ok?.length ?? 0})` : 'Guardar en Firestore'}
      </button>
      {state.status === 'done' && <p className="panel panel-ok" role="status">{state.message}</p>}
      {state.status === 'error' && <ErrorPanel error={state.error} title="La importación no terminó" />}
    </section>
  )
}
