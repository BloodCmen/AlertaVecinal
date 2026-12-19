// Lista + edición de una colección administrable, mostrando fuente y verificación de cada dato.
import { useState } from 'react'
import { CollectionState } from '../../shared/components/States.jsx'
import { VerificationBadge, SourceLine } from '../../shared/components/Badges.jsx'
import RecordForm from './RecordForm.jsx'
import { alertStatus, describeSource, STATUS_LABEL } from '../alerts/model.js'

function Summary({ schemaName, item }) {
  if (schemaName === 'alerts') {
    const src = describeSource(item)
    return <p className="small">{item.district} · {item.level} · {STATUS_LABEL[alertStatus(item)]} · {src.label}</p>
  }
  return (
    <p className="small">
      {item.district || item.type || ''} {item.verification && <VerificationBadge value={item.verification} />} <SourceLine source={item.source} sourceUrl={item.sourceUrl} />
    </p>
  )
}

export default function EntityManager({ schema, data, ctx }) {
  const [editing, setEditing] = useState(null) // null | 'new' | item
  const [saved, setSaved] = useState('')

  if (editing) {
    return <RecordForm key={editing === 'new' ? 'new' : editing.id} schema={schema} item={editing === 'new' ? null : editing} ctx={ctx}
      onDone={cancelled => { setEditing(null); if (!cancelled) setSaved('Cambios guardados y confirmados por Firestore.') }} />
  }
  return (
    <section>
      <div className="section-head">
        <h3>{schema.title}</h3>
        <button type="button" className="btn btn-primary" onClick={() => { setSaved(''); setEditing('new') }}>Nuevo</button>
      </div>
      {saved && <p className="panel panel-ok" role="status">{saved}</p>}
      <CollectionState data={data} empty="Todavía no hay registros. Crea uno o usa Importar JSON.">
        <ul className="admin-list">
          {data.items.map(item => (
            <li key={item.id}>
              <div>
                <strong>{item.title || item.name || item.id}</strong>
                <Summary schemaName={schema.name} item={item} />
              </div>
              <button type="button" className="btn btn-quiet" onClick={() => { setSaved(''); setEditing(item) }}>Editar</button>
            </li>
          ))}
        </ul>
      </CollectionState>
    </section>
  )
}
