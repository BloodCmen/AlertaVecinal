// Panel privado. Ocultar el enlace NO es seguridad: el acceso real lo controlan Authentication + reglas de Firestore.
import { useEffect, useId, useState } from 'react'
import { isDemo, missingFirebaseVars } from '../../shared/lib/firebase.js'
import { Loading, ErrorPanel } from '../../shared/components/States.jsx'
import Icon from '../../shared/components/Icon.jsx'
import { describeError } from '../../shared/lib/errors.js'
import { useAppData } from '../../app/AppData.jsx'
import { alertSchema } from '../alerts/model.js'
import { helpPointSchema } from '../help/model.js'
import { riskZoneSchema } from '../riskZones/model.js'
import { districtSchema } from '../districts/model.js'
import { watchAuth, login, logout, checkAdmin } from './service.js'
import ReportsQueue from './ReportsQueue.jsx'
import EntityManager from './EntityManager.jsx'
import ImportPanel from './ImportPanel.jsx'

const SCHEMAS = { alerts: alertSchema, helpPoints: helpPointSchema, riskZones: riskZoneSchema, districts: districtSchema }
const TABS = [
  { id: 'reportes', label: 'Reportes' },
  { id: 'alerts', label: 'Alertas' },
  { id: 'helpPoints', label: 'Salud y ayuda' },
  { id: 'riskZones', label: 'Zonas' },
  { id: 'districts', label: 'Distritos' },
  { id: 'importar', label: 'Importar JSON' },
]

function LoginForm() {
  const [cred, setCred] = useState({ email: '', password: '' })
  const [state, setState] = useState({ status: 'idle' })
  const id = useId()
  const submit = async e => {
    e.preventDefault()
    setState({ status: 'sending' })
    try { await login(cred.email, cred.password) } catch (error) {
      const code = error.code || ''
      const bad = code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found') || code.includes('invalid-email')
      setState({ status: 'error', error: bad ? { kind: 'permisos', message: 'Correo o contraseña incorrectos.', code } : describeError(error) })
    }
  }
  return (
    <form className="login" onSubmit={submit}>
      <h1 className="page-title">Panel de administración</h1>
      <div className="field"><label htmlFor={`${id}-e`}>Correo</label><input id={`${id}-e`} type="email" autoComplete="username" required value={cred.email} onChange={e => setCred({ ...cred, email: e.target.value })} /></div>
      <div className="field"><label htmlFor={`${id}-p`}>Contraseña</label><input id={`${id}-p`} type="password" autoComplete="current-password" required value={cred.password} onChange={e => setCred({ ...cred, password: e.target.value })} /></div>
      <button className="btn btn-primary" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Entrando…' : 'Entrar'}</button>
      {state.status === 'error' && <ErrorPanel error={state.error} title="No se pudo iniciar sesión" />}
    </form>
  )
}

export default function AdminPage() {
  const { districtNames, alerts, help, zones, districts } = useAppData()
  const [user, setUser] = useState(undefined)
  const [admin, setAdmin] = useState(null) // null = comprobando
  const [tab, setTab] = useState('reportes')

  useEffect(() => (isDemo ? undefined : watchAuth(u => { setUser(u); setAdmin(null); if (u) checkAdmin(u).then(setAdmin) })), [])

  if (isDemo) {
    return (
      <section>
        <h1 className="page-title">Panel de administración</h1>
        <ErrorPanel error={{ kind: 'configuracion', message: `El panel necesita Firebase configurado. Faltan variables: ${missingFirebaseVars.join(', ') || 'revisa la inicialización'}. Consulta el README.`, code: 'modo-demo' }} />
      </section>
    )
  }
  if (user === undefined) return <Loading>Comprobando sesión…</Loading>
  if (!user) return <LoginForm />
  if (admin === null) return <Loading>Comprobando permisos…</Loading>
  if (!admin) {
    return (
      <section>
        <h1 className="page-title">Panel de administración</h1>
        <ErrorPanel error={{ kind: 'permisos', message: 'Tu cuenta inició sesión, pero no tiene permisos de administración.', code: 'not-admin' }} />
        <div className="panel panel-info">
          <Icon name="info" size={18} />
          <div>
            <p>Para habilitarla, una persona con acceso a la consola de Firebase debe crear en Firestore el documento <code>admins/{'{UID}'}</code> con este UID:</p>
            <p><code className="uid">{user.uid}</code></p>
            <p>Luego publica las reglas de <code>firestore.rules</code> y vuelve a entrar.</p>
          </div>
        </div>
        <button type="button" className="btn btn-quiet" onClick={logout}><Icon name="logout" size={18} />Cerrar sesión</button>
      </section>
    )
  }

  const ctx = { districts: districtNames }
  const DATA = { alerts, helpPoints: help, riskZones: zones, districts: { ...districts, status: 'ready', items: districts, retry: () => {} } }
  return (
    <section className="admin">
      <div className="section-head">
        <h1 className="page-title">Panel de administración</h1>
        <button type="button" className="btn btn-quiet" onClick={logout}><Icon name="logout" size={18} />Salir ({user.email})</button>
      </div>
      <div className="tabs" role="tablist" aria-label="Secciones del panel">
        {TABS.map(t => <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} id={`tab-${t.id}`} aria-controls="admin-panel" onClick={() => setTab(t.id)}>{t.label}</button>)}
      </div>
      <div id="admin-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'reportes' && <ReportsQueue />}
        {SCHEMAS[tab] && <EntityManager key={tab} schema={SCHEMAS[tab]} data={DATA[tab]} ctx={ctx} />}
        {tab === 'importar' && <ImportPanel schemas={SCHEMAS} ctx={ctx} />}
      </div>
    </section>
  )
}
