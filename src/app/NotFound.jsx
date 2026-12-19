import Icon from '../shared/components/Icon.jsx'
import { ROUTES, href } from './routes.js'

export default function NotFound() {
  return (
    <section className="not-found">
      <Icon name="map" size={40} />
      <h1>No encontramos esta página</h1>
      <p>La dirección no existe o cambió. Elige una sección:</p>
      <ul className="link-list">
        {ROUTES.map(r => <li key={r.path}><a href={href(r.path)}>{r.label}</a></li>)}
      </ul>
    </section>
  )
}
