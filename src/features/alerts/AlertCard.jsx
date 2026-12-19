import Icon from '../../shared/components/Icon.jsx'
import { formatDate } from '../../shared/lib/format.js'
import { alertStatus, describeSource, LEVEL_LABEL, STATUS_LABEL } from './model.js'

export function LevelBadge({ level }) {
  return <span className={`level level-${level}`}><Icon name="alert" size={14} />{LEVEL_LABEL[level] || 'Nivel no indicado'}</span>
}

export default function AlertCard({ alert, now }) {
  const status = alertStatus(alert, now)
  const src = describeSource(alert)
  return (
    <article className={`alert-card status-${status}`}>
      <div className="alert-card-head">
        <LevelBadge level={alert.level} />
        <span className={`status status-${status}`}>{STATUS_LABEL[status]}</span>
      </div>
      <h3>{alert.title}</h3>
      {alert.recommendation && <p className="recommendation"><strong>Qué hacer:</strong> {alert.recommendation}</p>}
      {alert.description && <p>{alert.description}</p>}
      <dl className="meta">
        <div><dt>Distrito</dt><dd>{alert.district || 'No indicado'}</dd></div>
        <div><dt>Emisión</dt><dd>{formatDate(alert.issuedAt, 'Fecha de emisión no disponible')}</dd></div>
        <div><dt>Vigencia</dt><dd>{alert.expiresAt ? `Hasta ${formatDate(alert.expiresAt)}` : 'Sin fecha de vencimiento registrada'}</dd></div>
      </dl>
      <p className={`source source-${src.kind}`}>
        <Icon name={src.kind === 'oficial' ? 'shield' : 'info'} size={16} />
        <span>
          {src.label}. {src.note}{' '}
          {alert.sourceUrl && <a href={alert.sourceUrl} target="_blank" rel="noopener noreferrer">Ver aviso original<span className="sr-only"> (se abre en otra pestaña)</span></a>}
        </span>
      </p>
    </article>
  )
}
