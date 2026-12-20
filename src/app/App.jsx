import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AppDataProvider, useAppData, ALL } from './AppData.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import NotFound from './NotFound.jsx'
import { ROUTES, ADMIN_PATH, parseHash, href } from './routes.js'
import Icon from '../shared/components/Icon.jsx'
import { Loading, ErrorPanel } from '../shared/components/States.jsx'
import { isDemo, initError } from '../shared/lib/firebase.js'
import HomePage from '../features/alerts/HomePage.jsx'
import MapPage from '../features/map/MapPage.jsx'
import ReportPage from '../features/reports/ReportPage.jsx'
import PreparePage from '../features/prepare/PreparePage.jsx'
import AssistantPage from '../features/assistant/AssistantPage.jsx'
import HelpPage from '../features/help/HelpPage.jsx'

// El panel se carga aparte: el público no descarga su código.
const AdminPage = lazy(() => import('../features/admin/AdminPage.jsx'))

const PAGES = {
  '/': HomePage, '/mapa': MapPage, '/reportar': ReportPage, '/preparacion': PreparePage,
  '/asistente': AssistantPage, '/salud': HelpPage, [ADMIN_PATH]: AdminPage,
}

function useRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))
  useEffect(() => {
    const update = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return route
}

function DistrictPicker() {
  const { districtNames, district, setDistrict, districts } = useAppData()
  const demo = districts.every(d => d.verification === 'demo')
  return (
    <label className="district-picker">
      <span>Tu distrito{demo && <small> (zona de demostración)</small>}</span>
      <select value={district} onChange={e => setDistrict(e.target.value)}>
        {districtNames.map(d => <option key={d} value={d}>{d}</option>)}
        <option value={ALL}>Todos los distritos</option>
      </select>
    </label>
  )
}

function Shell() {
  const route = useRoute()
  const mainRef = useRef(null)
  const previous = useRef(route)
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    // Solo al CAMBIAR de sección (no en la carga inicial): lleva el foco al contenido para lectores de pantalla.
    if (previous.current === route) return
    previous.current = route
    window.scrollTo(0, 0)
    mainRef.current?.focus()
  }, [route])
  useEffect(() => {
    const markOnline = () => setOnline(true)
    const markOffline = () => setOnline(false)
    window.addEventListener('online', markOnline)
    window.addEventListener('offline', markOffline)
    return () => {
      window.removeEventListener('online', markOnline)
      window.removeEventListener('offline', markOffline)
    }
  }, [])

  const Page = route ? PAGES[route] : NotFound
  return (
    <>
      <a className="skip-link" href="#contenido" onClick={e => { e.preventDefault(); mainRef.current?.focus() }}>Saltar al contenido</a>
      <header className="topbar">
        <a className="brand" href={href('/')} aria-label="AlertaVecinal, inicio">
          <Icon name="wave" size={28} />
          <span>Alerta<strong>Vecinal</strong></span>
        </a>
        <DistrictPicker />
      </header>
      <nav className="mainnav" aria-label="Secciones">
        <ul>
          {ROUTES.map(r => (
            <li key={r.path}>
              <a href={href(r.path)} aria-current={route === r.path ? 'page' : undefined}>
                <Icon name={r.icon} size={22} /><span>{r.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <main id="contenido" ref={mainRef} tabIndex={-1}>
        {initError && <ErrorPanel error={{ kind: 'configuracion', message: 'Firebase tiene variables pero no se pudo iniciar. La app funciona en modo demostración.', code: initError.code || 'firebase-init' }} />}
        <p className={'mode-banner' + (isDemo ? ' is-demo' : '')}>
          <Icon name="info" size={18} />
          {isDemo
            ? 'Modo demostración: datos ficticios. Los reportes que envíes quedan solo en este navegador.'
            : 'AlertaVecinal no es un sistema oficial de alerta. Ante una emergencia, llama a los servicios de emergencia.'}
        </p>
        {!online && <p className="offline-banner" role="status"><Icon name="info" size={18} /><span><strong>Sin conexión.</strong> La página y el contenido de preparación guardados pueden seguir disponibles. Alertas actuales, mapa en vivo, reportes y Gemini necesitan internet; los datos guardados podrían estar desactualizados.</span></p>}
        <ErrorBoundary key={route || 'not-found'}>
          <Suspense fallback={<Loading />}>
            <Page />
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="footer">
        <p><strong>Emergencias:</strong> Policía <a href="tel:105">105</a> · Bomberos <a href="tel:116">116</a> · SAMU <a href="tel:106">106</a></p>
        <p>Esta aplicación orienta, pero no reemplaza a Defensa Civil, a los servicios de emergencia ni al personal de salud.</p>
        <p><a className="btn btn-quiet" href={href(ADMIN_PATH)}>Acceso del equipo</a></p>
      </footer>
    </>
  )
}

export default function App() {
  return (
    <AppDataProvider>
      <Shell />
    </AppDataProvider>
  )
}
