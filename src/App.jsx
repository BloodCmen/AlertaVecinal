import { useEffect, useState } from 'react'
import { watch, isDemo } from './services/data'
import { ZONE } from './data/demo'
import Home from './features/Home'
import MapView from './features/MapView'
import Report from './features/Report'
import Prepare from './features/Prepare'
import Assistant from './features/Assistant'
import Health from './features/Health'
import Admin from './features/Admin'

const NAV = { Inicio: '🏠', Mapa: '🗺️', Reportar: '📣', 'Preparación': '🎒', Asistente: '💬', 'Salud y ayuda': '➕' }
function useData(name) {
  const [s, set] = useState({ items: [], loading: true, error: false })
  useEffect(() => watch(name, items => set({ items, loading: false, error: false }), e => { console.error(e); set({ items: [], loading: false, error: true }) }), [name])
  return s
}
export default function App() {
  const [page, setPage] = useState('Inicio')
  const [district, setDistrict] = useState(ZONE.districts[0])
  const alerts = useData('alerts'), reports = useData('reports'), help = useData('helpPoints')
  const [hash, setHash] = useState(location.hash)
  useEffect(() => { const f = () => setHash(location.hash); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const go = p => { setPage(p); window.scrollTo(0, 0) }
  const props = { district, alerts, reports, help, go }
  const Page = { Inicio: Home, Mapa: MapView, Reportar: Report, 'Preparación': Prepare, Asistente: Assistant, 'Salud y ayuda': Health }[page]
  return <>
    <header>
      <h1>Alerta<span>Vecinal</span></h1>
      <label>Zona de demostración <select value={district} onChange={e => setDistrict(e.target.value)}>{ZONE.districts.map(d => <option key={d}>{d}</option>)}</select></label>
    </header>
    <nav>{Object.entries(NAV).map(([n, icon]) => <button key={n} aria-current={page === n ? 'page' : undefined} onClick={() => go(n)}><span aria-hidden="true">{icon}</span>{n}</button>)}</nav>
    <main>
      <p className="notice">{isDemo ? 'Modo demo: datos ficticios. Los reportes quedan solo en este navegador.' : 'Información no verificada oficialmente.'} Esta app no es un sistema oficial de alerta.</p>
      {hash === '#admin' ? <Admin /> : <Page {...props} />}
    </main>
  </>
}
