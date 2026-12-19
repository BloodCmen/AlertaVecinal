// Formulario generado desde el esquema del módulo (alertas, ayuda, zonas, distritos).
import { useId, useState } from 'react'
import { validateRecord } from '../../shared/lib/schema.js'
import { toDate } from '../../shared/lib/format.js'
import { describeError, logDev } from '../../shared/lib/errors.js'
import { ErrorPanel } from '../../shared/components/States.jsx'
import { saveEntity } from './service.js'

const pad = n => String(n).padStart(2, '0')
function toLocalInput(value) {
  const d = toDate(value)
  return d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}` : ''
}

function initialValues(schema, item) {
  const out = {}
  for (const [name, f] of Object.entries(schema.fields)) {
    const v = item?.[name] ?? f.default
    if (f.type === 'boolean') out[name] = v === true
    else if (f.type === 'datetime') out[name] = toLocalInput(v)
    else out[name] = v === undefined || v === null ? '' : String(v)
  }
  return out
}

/** Pasa los valores de los inputs (texto) a los tipos del esquema. */
function toTyped(schema, form) {
  const out = {}
  for (const [name, f] of Object.entries(schema.fields)) {
    const v = form[name]
    if (f.type === 'boolean') out[name] = v === true
    else if (v === '' || v === undefined) continue
    else if (f.type === 'number') out[name] = Number(String(v).replace(',', '.'))
    else if (f.type === 'datetime') out[name] = new Date(v).toISOString()
    else out[name] = typeof v === 'string' ? v.trim() : v
  }
  return out
}

export default function RecordForm({ schema, item, ctx, onDone }) {
  const [form, setForm] = useState(() => initialValues(schema, item))
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ status: 'idle' })
  const id = useId()
  const set = (name, value) => { setForm(f => ({ ...f, [name]: value })); setErrors(e => ({ ...e, [name]: undefined })) }

  async function submit(e) {
    e.preventDefault()
    const result = validateRecord(schema, toTyped(schema, form), ctx)
    if (!result.ok) { setErrors(result.errors); return }
    setState({ status: 'saving' })
    try {
      await saveEntity(schema.name, item?.id, result.value)
      setState({ status: 'saved' })
      onDone?.()
    } catch (error) {
      logDev(`guardar ${schema.name}`, error)
      setState({ status: 'error', error: describeError(error) })
    }
  }

  return (
    <form className="record-form" onSubmit={submit} noValidate>
      <h3>{item ? `Editar: ${item.title || item.name || item.id}` : `Nuevo registro en ${schema.title}`}</h3>
      {Object.entries(schema.fields).map(([name, f]) => {
        const fid = `${id}-${name}`
        const errId = errors[name] ? `${fid}-err` : undefined
        const helpId = f.help ? `${fid}-help` : undefined
        const describedBy = [errId, helpId].filter(Boolean).join(' ') || undefined
        const options = f.type === 'select' ? (typeof f.options === 'function' ? f.options(ctx) : f.options) : []
        return (
          <div className={'field' + (f.type === 'boolean' ? ' field-inline' : '')} key={name}>
            {f.type === 'boolean' ? (
              <label className="check"><input type="checkbox" checked={form[name]} onChange={e => set(name, e.target.checked)} />{f.label}</label>
            ) : (
              <>
                <label htmlFor={fid}>{f.label}{f.required && <span aria-hidden="true"> *</span>}</label>
                {f.type === 'textarea' ? <textarea id={fid} rows={3} value={form[name]} maxLength={f.max} onChange={e => set(name, e.target.value)} aria-invalid={!!errors[name]} aria-describedby={describedBy} required={f.required} />
                  : f.type === 'select' ? (
                    <select id={fid} value={form[name]} onChange={e => set(name, e.target.value)} aria-invalid={!!errors[name]} aria-describedby={describedBy} required={f.required}>
                      <option value="">Elige…</option>
                      {options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input id={fid} value={form[name]} onChange={e => set(name, e.target.value)} aria-invalid={!!errors[name]} aria-describedby={describedBy} required={f.required}
                      type={f.type === 'datetime' ? 'datetime-local' : f.type === 'url' ? 'url' : 'text'}
                      inputMode={f.type === 'number' ? 'decimal' : undefined} maxLength={f.max && f.type !== 'number' ? f.max : undefined} />
                  )}
              </>
            )}
            {f.help && <p className="hint" id={helpId}>{f.help}</p>}
            {errors[name] && <p className="field-error" id={errId}>{errors[name]}</p>}
          </div>
        )
      })}
      {errors._ && <p className="field-error">{errors._}</p>}
      {state.status === 'error' && <ErrorPanel error={state.error} title="No se guardó" />}
      <div className="actions">
        <button className="btn btn-primary" disabled={state.status === 'saving'}>{state.status === 'saving' ? 'Guardando…' : 'Guardar'}</button>
        <button type="button" className="btn btn-quiet" onClick={() => onDone?.(true)}>Cancelar</button>
      </div>
    </form>
  )
}
