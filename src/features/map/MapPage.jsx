import { useMemo, useState } from 'react'
import { useAppData, ALL } from '../../app/AppData.jsx'
import LeafletMap, { KIND_STYLE } from '../../shared/components/LeafletMap.jsx'
import { ErrorPanel, Loading } from '../../shared/components/States.jsx'
import Icon from '../../shared/components/Icon.jsx'
import { REGION_VIEW } from '../districts/model.js'
import { buildMarkers, LAYERS } from './layers.js'
import { ANA_SAFE_MAP_URL, HISTORICAL_SAFE_PLACES } from './historicalSafePlaces.js'

export default function MapPage() {
  const { district, districts, reports, help, zones } = useAppData()
  const [hidden, setHidden] = useState([])
  const [selectedId, setSelectedId] = useState(null)

  const all = useMemo(() => buildMarkers({ reports: reports.items, help: help.items, zones: zones.items, safePlaces: HISTORICAL_SAFE_PLACES }), [reports.items, help.items, zones.items])
  const inZone = useMemo(() => (district === ALL ? all : all.filter(m => m.district === district)), [all, district])
  const visible = useMemo(() => inZone.filter(m => !hidden.includes(m.kind)), [inZone, hidden])
  const counts = Object.fromEntries(LAYERS.map(l => [l.key, inZone.filter(m => m.kind === l.key).length]))

  const d = districts.find(x => x.name === district)
  const fallbackView = d ? { center: [d.centerLat, d.centerLng], zoom: d.zoom || 14 } : REGION_VIEW
  const loading = [reports, help, zones].some(x => x.status === 'loading')
  const failed = [['reportes', reports], ['puntos de salud y ayuda', help], ['zonas vulnerables', zones]].filter(([, x]) => x.status === 'error')
  const toggle = key => setHidden(h => (h.includes(key) ? h.filter(x => x !== key) : [...h, key]))
  const selected = visible.find(m => m.id === selectedId)

  return (
    <>
      <h1 className="page-title">Mapa de riesgos{district === ALL ? '' : `: ${district}`}</h1>
      <div className="panel panel-warn">
        <Icon name="alert" size={20} />
        <div>
          <p><strong>Referencia histórica, no instrucción vigente:</strong> la capa verde muestra cuatro lugares llamados “zonas seguras” en un mapa de ANA de 2015 para la quebrada San Ildefonso. Sus coordenadas se trazaron de forma aproximada; no se confirmó que sigan disponibles ni que hoy sean seguros. No uses estos puntos para decidir una evacuación: sigue a Defensa Civil y a tu municipalidad.</p>
          <p><a href={ANA_SAFE_MAP_URL} target="_blank" rel="noopener noreferrer">Consultar el mapa original de ANA en SIGRID<span className="sr-only"> (se abre en otra pestaña)</span></a></p>
          {d && d.verification !== 'verificado' && <p>El encuadre de {district} es aproximado o no está verificado; no representa los límites oficiales del distrito.</p>}
        </div>
      </div>

      <fieldset className="layer-filter">
        <legend>Capas visibles</legend>
        {LAYERS.map(l => (
          <label key={l.key} className={`layer-chip chip-${l.key}`}>
            <input type="checkbox" checked={!hidden.includes(l.key)} onChange={() => toggle(l.key)} />
            <span className={`mk-legend mk-${l.key}`} aria-hidden="true" />
            {l.label} <span className="count">({counts[l.key]})</span>
          </label>
        ))}
      </fieldset>

      {loading && <Loading>Cargando puntos del mapa…</Loading>}
      {failed.map(([name, x]) => <ErrorPanel key={name} error={x.error} onRetry={x.retry} title={`No se pudieron cargar los ${name}`} />)}

      <LeafletMap
        label={`Mapa de ${district === ALL ? 'todos los distritos' : district}`}
        markers={visible}
        fallbackView={fallbackView}
        focusKey={`${district}|${loading ? 'cargando' : 'listo'}`}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      <p className="hint">Mapa base: © colaboradores de OpenStreetMap. Usa la lista de abajo para navegar los puntos con teclado o lector de pantalla.</p>

      {selected && (
        <section className="point-sheet" aria-live="polite" aria-label="Ficha del punto seleccionado">
          <p className="eyebrow">{KIND_STYLE[selected.kind].label}</p>
          <h2>{selected.title}</h2>
          {selected.lines.filter(Boolean).map((l, i) => <p key={i}>{l}</p>)}
          <button type="button" className="btn btn-quiet" onClick={() => setSelectedId(null)}><Icon name="close" size={16} />Cerrar ficha</button>
        </section>
      )}

      <section aria-labelledby="lista-puntos">
        <h2 id="lista-puntos">Puntos en el mapa ({visible.length})</h2>
        {!loading && !visible.length && <p className="state state-empty">No hay puntos registrados para esta zona con las capas elegidas.</p>}
        <ul className="point-list">
          {visible.map(m => (
            <li key={m.id}>
              <button type="button" className={m.id === selectedId ? 'is-selected' : ''} onClick={() => setSelectedId(m.id)} aria-pressed={m.id === selectedId}>
                <span className={`mk-legend mk-${m.kind}`} aria-hidden="true" />
                <span><strong>{m.title}</strong><small>{KIND_STYLE[m.kind].label} · {m.district || 'sin distrito'}</small></span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
