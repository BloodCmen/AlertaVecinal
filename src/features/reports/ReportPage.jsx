import { useId, useMemo, useRef, useState } from 'react'
import { useAppData, ALL } from '../../app/AppData.jsx'
import LeafletMap from '../../shared/components/LeafletMap.jsx'
import Icon from '../../shared/components/Icon.jsx'
import { ErrorPanel } from '../../shared/components/States.jsx'
import { describeError, logDev } from '../../shared/lib/errors.js'
import { isDemo } from '../../shared/lib/firebase.js'
import { CATEGORIES, DESCRIPTION_MAX, validatePhoto, validateReport } from './model.js'
import { cloudinaryConfigured } from './cloudinary.js'
import { submitReport, cooldownLeft } from './service.js'

function viewFor(districts, name) {
  const d = districts.find(x => x.name === name)
  return d ? { center: [d.centerLat, d.centerLng], zoom: d.zoom || 14 } : undefined
}

export default function ReportPage() {
  const { districts, districtNames, district } = useAppData()
  const initial = { category: '', description: '', district: district === ALL ? districtNames[0] : district, lat: '', lng: '' }
  const [form, setForm] = useState(initial)
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ status: 'idle' }) // idle | sending | sent | error
  const [geoMsg, setGeoMsg] = useState('')
  const fileInput = useRef(null)
  const id = useId()

  const latitude = form.lat === '' ? NaN : Number(form.lat)
  const longitude = form.lng === '' ? NaN : Number(form.lng)
  const picked = Number.isFinite(latitude) && Number.isFinite(longitude) ? { lat: latitude, lng: longitude } : null
  const fallbackView = useMemo(() => viewFor(districts, form.district), [districts, form.district])

  const set = (name, value) => { setForm(f => ({ ...f, [name]: value })); setErrors(e => ({ ...e, [name]: undefined, location: name === 'lat' || name === 'lng' ? undefined : e.location })) }
  const pick = p => { setForm(f => ({ ...f, lat: p.lat.toFixed(5), lng: p.lng.toFixed(5) })); setErrors(e => ({ ...e, location: undefined })) }

  const locate = () => {
    setGeoMsg('')
    if (!navigator.geolocation) return setGeoMsg('Tu navegador no permite ubicarte. Marca el punto en el mapa.')
    setGeoMsg('Buscando tu ubicación…')
    navigator.geolocation.getCurrentPosition(
      p => { pick({ lat: p.coords.latitude, lng: p.coords.longitude }); setGeoMsg('Ubicación agregada. Puedes ajustarla tocando el mapa.') },
      () => setGeoMsg('No se obtuvo tu ubicación (permiso denegado o sin señal). Marca el punto en el mapa.'),
      { timeout: 10000, maximumAge: 60000 },
    )
  }

  const onFile = e => {
    const f = e.target.files?.[0] || null
    const problem = validatePhoto(f)
    setErrors(x => ({ ...x, photo: problem || undefined }))
    setFile(problem ? null : f)
    if (problem) e.target.value = ''
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (state.status === 'sending') return
    const input = { category: form.category, description: form.description, district: form.district, latitude, longitude }
    const found = validateReport(input, districtNames)
    if (Object.keys(found).length) { setErrors(found); return }
    const wait = cooldownLeft()
    if (wait > 0) { setState({ status: 'error', error: { kind: 'validacion', message: `Acabas de enviar un reporte. Espera ${Math.ceil(wait / 1000)} segundos antes de enviar otro.` } }); return }
    setState({ status: 'sending' })
    try {
      const result = await submitReport(input, file, districtNames)
      setState({ status: 'sent', ...result })
    } catch (error) {
      logDev('envío de reporte', error)
      if (error.fields) setErrors(error.fields)
      setState({ status: 'error', error: describeError(error) })
    }
  }

  const reset = () => { setForm(initial); setFile(null); setErrors({}); setGeoMsg(''); setState({ status: 'idle' }) }

  if (state.status === 'sent') {
    return (
      <section className="confirmation" aria-live="polite">
        <Icon name="check" size={32} />
        <h1>Reporte recibido</h1>
        <p><strong>Estado: pendiente de revisión.</strong> Un administrador lo revisará antes de publicarlo en el mapa.</p>
        {isDemo && <p>Modo demostración: el reporte quedó guardado solo en este navegador.</p>}
        {state.photoWarning && <p className="panel panel-warn">El reporte se envió sin foto: {state.photoWarning}</p>}
        <p className="panel panel-warn"><Icon name="alert" size={18} />Enviar un reporte no es pedir ayuda de emergencia. Si hay personas en peligro, llama al 105, 116 o 106.</p>
        <button type="button" className="btn" onClick={reset}>Enviar otro reporte</button>
      </section>
    )
  }

  const err = name => errors[name] && <p className="field-error" id={`${id}-${name}-err`}>{errors[name]}</p>
  const described = name => (errors[name] ? `${id}-${name}-err` : undefined)
  const sending = state.status === 'sending'
  const errorCount = Object.values(errors).filter(Boolean).length

  return (
    <form className="report-form" onSubmit={onSubmit} noValidate aria-busy={sending}>
      <h1 className="page-title">Reportar un incidente</h1>
      <div className="panel panel-warn">
        <Icon name="alert" size={20} />
        <div>
          <p><strong>Esto no avisa a los servicios de emergencia.</strong> Si hay personas en peligro, llama al <a href="tel:105">105</a>, <a href="tel:116">116</a> o <a href="tel:106">106</a>.</p>
          <p>Reporta solo desde un lugar seguro. No incluyas nombres, rostros, placas, documentos ni otros datos personales.</p>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">{errorCount ? `Hay ${errorCount} campos por revisar.` : ''}</p>

      <div className="field">
        <label htmlFor={`${id}-cat`}>Categoría</label>
        <select id={`${id}-cat`} value={form.category} onChange={e => set('category', e.target.value)} aria-invalid={!!errors.category} aria-describedby={described('category')}>
          <option value="">Elige una categoría</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        {err('category')}
      </div>

      <div className="field">
        <label htmlFor={`${id}-desc`}>Descripción breve</label>
        <textarea id={`${id}-desc`} rows={3} maxLength={DESCRIPTION_MAX} value={form.description} onChange={e => set('description', e.target.value)}
          aria-invalid={!!errors.description} aria-describedby={[described('description'), `${id}-desc-count`].filter(Boolean).join(' ')} />
        <p className="hint" id={`${id}-desc-count`}>{form.description.length} de {DESCRIPTION_MAX} caracteres</p>
        {err('description')}
      </div>

      <div className="field">
        <label htmlFor={`${id}-dist`}>Distrito</label>
        <select id={`${id}-dist`} value={form.district} onChange={e => set('district', e.target.value)} aria-invalid={!!errors.district} aria-describedby={described('district')}>
          {districtNames.map(d => <option key={d}>{d}</option>)}
        </select>
        {err('district')}
      </div>

      <fieldset className="field">
        <legend>Ubicación</legend>
        <p className="hint">Toca el mapa para marcar el lugar, o usa tu ubicación.</p>
        <LeafletMap label="Mapa para marcar la ubicación del reporte" fallbackView={fallbackView} focusKey={form.district} onPick={pick} picked={picked} />
        <button type="button" className="btn btn-quiet" onClick={locate}><Icon name="locate" size={18} />Usar mi ubicación</button>
        <p className="hint" aria-live="polite">{geoMsg}</p>
        <div className="two-cols">
          <div><label htmlFor={`${id}-lat`}>Latitud</label><input id={`${id}-lat`} inputMode="decimal" value={form.lat} onChange={e => set('lat', e.target.value)} aria-invalid={!!errors.location} aria-describedby={described('location')} /></div>
          <div><label htmlFor={`${id}-lng`}>Longitud</label><input id={`${id}-lng`} inputMode="decimal" value={form.lng} onChange={e => set('lng', e.target.value)} aria-invalid={!!errors.location} aria-describedby={described('location')} /></div>
        </div>
        {err('location')}
      </fieldset>

      <div className="field">
        <label htmlFor={`${id}-photo`}>Foto (opcional): JPG, PNG o WebP, máximo 5 MB</label>
        {cloudinaryConfigured || isDemo
          ? <input id={`${id}-photo`} ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} aria-describedby={described('photo')} />
          : <p className="hint">La carga de fotos no está configurada en este sitio. Puedes enviar el reporte sin foto.</p>}
        {isDemo && !cloudinaryConfigured && <p className="hint">En modo demostración, sin Cloudinary configurado, el reporte se guarda sin la foto.</p>}
        {err('photo')}
      </div>

      {state.status === 'error' && <ErrorPanel error={state.error} title="No se pudo confirmar el envío" />}
      {state.status === 'error' && state.error.kind !== 'validacion' && <p className="hint">Antes de reintentar, espera un momento: si el reporte llegó, no hace falta enviarlo otra vez.</p>}

      <button className="btn btn-primary" disabled={sending}>{sending ? 'Enviando…' : 'Enviar reporte'}</button>
    </form>
  )
}
