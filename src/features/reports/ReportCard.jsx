import { formatDate } from '../../shared/lib/format.js'
import { REPORT_STATUS_LABEL } from './model.js'

export default function ReportCard({ report }) {
  const status = report.demo ? 'demo' : report.status
  return (
    <article className="report-card">
      <p className="eyebrow">{report.category}</p>
      <p>{report.description}</p>
      {typeof report.imageUrl === 'string' && report.imageUrl.startsWith('https://res.cloudinary.com/') &&
        <img src={report.imageUrl} alt={`Foto del reporte: ${report.category}`} loading="lazy" />}
      <p className="meta-line">
        {report.district} · {formatDate(report.createdAt)} ·{' '}
        <span className={`status status-${status}`}>{REPORT_STATUS_LABEL[status] || 'Sin estado'}</span>
        {report.localOnly && ' · Visible solo en este navegador'}
      </p>
    </article>
  )
}
