import { useMemo } from 'react'
import { useAppData, inDistrict, ALL } from '../../app/AppData.jsx'
import { CollectionState, Loading, ErrorPanel } from '../../shared/components/States.jsx'
import Icon from '../../shared/components/Icon.jsx'
import AlertCard, { LevelBadge } from './AlertCard.jsx'
import { alertStatus, sortAlerts, LEVELS } from './model.js'
import ReportCard from '../reports/ReportCard.jsx'

const OFFICIAL_CHANNELS = [
  { name: 'SENAMHI – avisos meteorológicos', url: 'https://www.senamhi.gob.pe/' },
  { name: 'INDECI – Defensa Civil', url: 'https://www.gob.pe/indeci' },
]

export default function HomePage() {
  const { district, alerts, reports } = useAppData()
  const now = useMemo(() => new Date(), [alerts.items])
  const mine = useMemo(() => sortAlerts(inDistrict(alerts.items, district), now), [alerts.items, district, now])
  const active = mine.filter(a => alertStatus(a, now) === 'activa')
  const past = mine.filter(a => alertStatus(a, now) !== 'activa')
  const top = active[0]
  const place = district === ALL ? 'todos los distritos' : district
  const latest = inDistrict(reports.items, district).slice(0, 3)

  return (
    <>
      <h1 className="page-title">Alertas en {place}</h1>

      <section className={`status-hero ${top ? 'hero-' + top.level : 'hero-none'}`} aria-live="polite">
        {alerts.status === 'loading' && <Loading>Consultando alertas…</Loading>}
        {alerts.status === 'error' && <ErrorPanel error={alerts.error} onRetry={alerts.retry} title="No se pudieron cargar las alertas" />}
        {alerts.status === 'ready' && (top ? (
          <>
            <ol className="level-scale" aria-label="Nivel de alerta">
              {LEVELS.map(l => <li key={l} className={top.level === l ? 'on' : ''} aria-current={top.level === l ? 'true' : undefined}>{l}</li>)}
            </ol>
            <div>
              <LevelBadge level={top.level} />
              <p className="hero-title">{top.title}</p>
              <p className="hero-text">{top.recommendation}</p>
              {active.length > 1 && <p className="muted">Hay {active.length} alertas vigentes registradas. Revisa la lista.</p>}
            </div>
          </>
        ) : (
          <div>
            <p className="hero-title">No hay alertas activas registradas; consulta los canales oficiales.</p>
            <p className="hero-text">Que no haya registros aquí no significa que la zona esté libre de riesgo.</p>
            <ul className="link-list inline">
              {OFFICIAL_CHANNELS.map(c => <li key={c.url}><a href={c.url} target="_blank" rel="noopener noreferrer">{c.name}<span className="sr-only"> (se abre en otra pestaña)</span></a></li>)}
            </ul>
          </div>
        ))}
      </section>

      <nav className="quick-actions" aria-label="Accesos rápidos">
        <a href="#/mapa"><Icon name="map" />Ver mapa de {place}</a>
        <a href="#/reportar"><Icon name="report" />Reportar un incidente</a>
        <a href="#/preparacion"><Icon name="backpack" />Preparar a mi familia</a>
        <a href="#/salud"><Icon name="health" />Salud y puntos de ayuda</a>
      </nav>

      {alerts.status === 'ready' && active.length > 0 && (
        <section aria-labelledby="vigentes">
          <h2 id="vigentes">Alertas vigentes</h2>
          {active.map(a => <AlertCard key={a.id} alert={a} now={now} />)}
        </section>
      )}

      {alerts.status === 'ready' && past.length > 0 && (
        <details className="history">
          <summary>Alertas vencidas o finalizadas ({past.length})</summary>
          {past.map(a => <AlertCard key={a.id} alert={a} now={now} />)}
        </details>
      )}

      <section aria-labelledby="ultimos">
        <h2 id="ultimos">Reportes ciudadanos recientes</h2>
        <CollectionState data={reports} items={latest} empty="Aún no hay reportes publicados para esta zona.">
          {latest.map(r => <ReportCard key={r.id} report={r} />)}
        </CollectionState>
      </section>
    </>
  )
}
