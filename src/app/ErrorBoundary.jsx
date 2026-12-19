import { Component } from 'react'
import Icon from '../shared/components/Icon.jsx'

/** Evita la pantalla en blanco ante un error inesperado de React. */
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) console.warn('[AlertaVecinal] Error de interfaz:', error?.message, info?.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <section className="panel panel-error page-error" role="alert">
        <Icon name="alert" size={26} />
        <div>
          <h1>Esta sección tuvo un problema</h1>
          <p>No perdiste nada de lo guardado. Puedes reintentar o volver al inicio.</p>
          <div className="actions">
            <button type="button" className="btn" onClick={() => this.setState({ error: null })}><Icon name="refresh" size={18} />Reintentar</button>
            <a className="btn btn-quiet" href="#/">Ir al inicio</a>
          </div>
          <p className="tech-ref">Referencia técnica: {this.state.error?.name || 'Error'}</p>
        </div>
      </section>
    )
  }
}
