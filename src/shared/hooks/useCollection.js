import { useCallback, useEffect, useState } from 'react'
import { subscribe } from '../lib/dataSource.js'
import { describeError, logDev } from '../lib/errors.js'

/** Estado uniforme: loading | ready | error, con reintento. */
export function useCollection(name, options = {}, normalize = x => x) {
  const [state, setState] = useState({ status: 'loading', items: [], error: null })
  const [attempt, setAttempt] = useState(0)
  const scope = options.scope
  const enabled = options.enabled !== false
  useEffect(() => {
    if (!enabled) return undefined
    setState(s => ({ ...s, status: 'loading', error: null }))
    const stop = subscribe(name, { scope }, items => setState({ status: 'ready', items: items.map(normalize), error: null }), error => {
      logDev(`lectura de ${name}`, error)
      setState({ status: 'error', items: [], error: describeError(error) })
    })
    return stop
    // normalize es estable (función de módulo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, scope, attempt, enabled])
  const retry = useCallback(() => setAttempt(a => a + 1), [])
  return { ...state, retry }
}
