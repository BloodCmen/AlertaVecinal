import Icon from './Icon.jsx'
import { VERIFICATION_LABEL } from '../lib/verification.js'

/** Estado de verificación siempre con texto (no solo color). */
export function VerificationBadge({ value }) {
  const icon = value === 'verificado' ? 'check' : value === 'demo' ? 'info' : 'alert'
  return <span className={`badge verif-${value.replace(' ', '-')}`}><Icon name={icon} size={14} />{VERIFICATION_LABEL[value] || 'Sin verificar'}</span>
}

export function SourceLine({ source, sourceUrl }) {
  if (!source && !sourceUrl) return <span className="muted">Fuente no registrada</span>
  return (
    <span className="source-line">
      Fuente: {sourceUrl
        ? <a href={sourceUrl} target="_blank" rel="noopener noreferrer">{source || 'enlace'}<Icon name="external" size={14} /><span className="sr-only"> (se abre en otra pestaña)</span></a>
        : source}
    </span>
  )
}
