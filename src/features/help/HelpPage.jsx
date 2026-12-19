import { useId, useMemo, useState } from 'react'
import { useAppData, ALL } from '../../app/AppData.jsx'
import { CollectionState } from '../../shared/components/States.jsx'
import { VerificationBadge, SourceLine } from '../../shared/components/Badges.jsx'
import Icon from '../../shared/components/Icon.jsx'
import { hasCoords, mapsLink } from '../../shared/lib/geo.js'
import { HELP_TYPES, showContact } from './model.js'

const ORDER = { verificado: 0, 'sin verificar': 1, demo: 2 }

function HelpCard({ point }) {
  const contact = showContact(point)
  return (
    <article className={`help-card verif-${point.verification.replace(' ', '-')}`}>
      <p className="eyebrow">{point.type}</p>
      <h3>{point.name}</h3>
      <p>{point.address} · {point.district || 'Distrito no indicado'}</p>
      <VerificationBadge value={point.verification} />
      {contact && point.schedule && <p><strong>Horario:</strong> {point.schedule}</p>}
      {contact && point.phone && <p><a href={'tel:' + point.phone.replace(/\s/g, '')}><Icon name="phone" size={16} />Llamar al {point.phone}</a></p>}
      {!contact && <p className="hint">Teléfono y horario no se muestran hasta que el dato esté verificado.</p>}
      {point.verification === 'demo' && <p className="hint">Punto ficticio: no acudas a esta ubicación.</p>}
      <p className="small"><SourceLine source={point.source} sourceUrl={point.sourceUrl} /></p>
      {hasCoords(point) && point.verification !== 'demo' && (
        <p>
          <a href={mapsLink(point.latitude, point.longitude)} target="_blank" rel="noopener noreferrer"><Icon name="pin" size={16} />Abrir ubicación en el mapa<span className="sr-only"> (se abre en otra pestaña)</span></a>
          <br /><small>Esto no garantiza que el lugar esté abierto ni que tenga medicamentos disponibles.</small>
        </p>
      )}
    </article>
  )
}

export default function HelpPage() {
  const { help, district, districtNames } = useAppData()
  const [type, setType] = useState('')
  const [where, setWhere] = useState(district)
  const id = useId()
  const items = useMemo(() => help.items
    .filter(h => (!type || h.type === type) && (where === ALL || h.district === where))
    .sort((a, b) => ORDER[a.verification] - ORDER[b.verification] || a.name.localeCompare(b.name)), [help.items, type, where])

  return (
    <>
      <h1 className="page-title">Salud y puntos de ayuda</h1>
      <p className="panel panel-info"><Icon name="info" size={18} />Antes de acudir, confirma que el lugar está atendiendo. Ante una emergencia médica llama al SAMU <a href="tel:106">106</a>.</p>

      <div className="filters" role="group" aria-label="Filtros">
        <div>
          <label htmlFor={`${id}-type`}>Tipo</label>
          <select id={`${id}-type`} value={type} onChange={e => setType(e.target.value)}>
            <option value="">Todos los tipos</option>
            {HELP_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-dist`}>Distrito</label>
          <select id={`${id}-dist`} value={where} onChange={e => setWhere(e.target.value)}>
            {districtNames.map(d => <option key={d}>{d}</option>)}
            <option value={ALL}>Todos los distritos</option>
          </select>
        </div>
      </div>

      <p aria-live="polite" className="muted">{help.status === 'ready' ? `${items.length} lugares encontrados` : ''}</p>
      <CollectionState data={help} items={items} empty="No hay lugares registrados con estos filtros.">
        <div className="card-grid">{items.map(p => <HelpCard key={p.id} point={p} />)}</div>
      </CollectionState>
    </>
  )
}
