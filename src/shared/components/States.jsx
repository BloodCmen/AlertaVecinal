// Estados de interfaz comunes: cargando, error (con tipo y reintento), vacío.
import Icon from './Icon.jsx'

const TITLES = {
  permisos: 'Sin permiso para ver esta información',
  conexion: 'Sin conexión con el servidor',
  configuracion: 'Configuración incompleta',
  carga: 'No se pudo cargar la información',
  validacion: 'Revisa los datos',
}

export function Loading({ children = 'Cargando…' }) {
  return <p className="state state-loading" role="status"><span className="spinner" aria-hidden="true" />{children}</p>
}

export function ErrorPanel({ error, onRetry, title }) {
  const kind = error?.kind || 'carga'
  return (
    <div className={`panel panel-error kind-${kind}`} role="alert">
      <Icon name="alert" size={22} />
      <div>
        <p className="panel-title">{title || TITLES[kind]}</p>
        <p>{error?.message || 'Inténtalo nuevamente en unos momentos.'}</p>
        {onRetry && <button type="button" className="btn btn-quiet" onClick={onRetry}><Icon name="refresh" size={18} />Reintentar</button>}
        {error?.code && <p className="tech-ref">Referencia técnica: {error.code}</p>}
      </div>
    </div>
  )
}

export function Empty({ children }) {
  return <p className="state state-empty">{children}</p>
}

/** Renderiza según el estado de una colección cargada con useCollection. */
export function CollectionState({ data, items = data.items, empty, children }) {
  if (data.status === 'loading') return <Loading />
  if (data.status === 'error') return <ErrorPanel error={data.error} onRetry={data.retry} />
  if (!items.length) return <Empty>{empty}</Empty>
  return children
}
