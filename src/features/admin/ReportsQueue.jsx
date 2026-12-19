import { useEffect, useMemo, useState } from 'react'
import { ErrorPanel, Loading, Empty } from '../../shared/components/States.jsx'
import { describeError, logDev } from '../../shared/lib/errors.js'
import { formatDate } from '../../shared/lib/format.js'
import { hasCoords, mapsLink } from '../../shared/lib/geo.js'
import { normalizeReport, REPORT_STATUS, REPORT_STATUS_LABEL } from '../reports/model.js'
import { watchAllReports, moderateReport } from './service.js'

function useAllReports() {
  const [state, setState] = useState({ status: 'loading', items: [] })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => watchAllReports(
    items => setState({ status: 'ready', items: items.map(normalizeReport) }),
    error => { logDev('cola de reportes', error); setState({ status: 'error', items: [], error: describeError(error) }) },
  ), [attempt])
  return { ...state, retry: () => setAttempt(a => a + 1) }
}

function QueueItem({ report }) {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(report.reviewNote || '')
  const [error, setError] = useState(null)
  const act = async status => {
    setBusy(true); setError(null)
    try { await moderateReport(report.id, status, note) } catch (e) { logDev('moderación', e); setError(describeError(e)) }
    setBusy(false)
  }
  return (
    <li className="queue-item">
      <p className="eyebrow">{report.category} · {report.district}</p>
      <p>{report.description}</p>
      {typeof report.imageUrl === 'string' && report.imageUrl.startsWith('https://res.cloudinary.com/') &&
        <img src={report.imageUrl} alt={`Foto enviada: ${report.category}`} loading="lazy" />}
      <p className="small">
        Recibido: {formatDate(report.createdAt)} · Estado: {REPORT_STATUS_LABEL[report.status] || report.status}
        {hasCoords(report) && <> · <a href={mapsLink(report.latitude, report.longitude)} target="_blank" rel="noopener noreferrer">Ver ubicación</a></>}
        {report.reviewedAt && <> · Revisado: {formatDate(report.reviewedAt)}</>}
      </p>
      <label className="small">Nota interna (opcional)<input value={note} maxLength={300} onChange={e => setNote(e.target.value)} /></label>
      <p className="hint">Antes de publicar, comprueba que no muestre rostros, nombres, placas ni documentos.</p>
      <div className="actions">
        {report.status !== 'publicado' && <button type="button" className="btn btn-primary" disabled={busy} onClick={() => act('publicado')}>Publicar</button>}
        {report.status !== 'rechazado' && <button type="button" className="btn btn-danger" disabled={busy} onClick={() => act('rechazado')}>Rechazar</button>}
        {report.status !== 'pendiente' && <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => act('pendiente')}>Volver a pendiente</button>}
      </div>
      {error && <ErrorPanel error={error} title="No se aplicó el cambio" />}
    </li>
  )
}

export default function ReportsQueue() {
  const data = useAllReports()
  const [filter, setFilter] = useState('pendiente')
  const counts = useMemo(() => Object.fromEntries(REPORT_STATUS.map(s => [s, data.items.filter(r => r.status === s).length])), [data.items])
  const items = useMemo(() => data.items.filter(r => r.status === filter).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))), [data.items, filter])

  return (
    <section>
      <h3>Moderación de reportes</h3>
      <div className="segmented" role="group" aria-label="Filtrar por estado">
        {REPORT_STATUS.map(s => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>{REPORT_STATUS_LABEL[s]} ({counts[s] ?? 0})</button>
        ))}
      </div>
      {data.status === 'loading' && <Loading />}
      {data.status === 'error' && <ErrorPanel error={data.error} onRetry={data.retry} />}
      {data.status === 'ready' && (items.length ? <ul className="queue">{items.map(r => <QueueItem key={r.id} report={r} />)}</ul> : <Empty>No hay reportes en este estado.</Empty>)}
    </section>
  )
}
