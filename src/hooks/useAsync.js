import { useCallback, useEffect, useRef, useState } from 'react'

// Runs an async loader on mount (and when deps change); ignores results from stale calls.
export function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: undefined, error: null, loading: true })
  const callId = useRef(0)

  const run = useCallback(() => {
    const id = ++callId.current
    setState((s) => ({ ...s, loading: true, error: null }))
    return Promise.resolve()
      .then(loader)
      .then(
        (data) => id === callId.current && setState({ data, error: null, loading: false }),
        (error) => id === callId.current && setState({ data: undefined, error, loading: false }),
      )
    // Generic hook: callers pass the loader's dependencies, like useEffect.
    // oxlint-disable-next-line react-hooks/exhaustive-deps, react/use-memo
  }, deps)

  useEffect(() => {
    run()
  }, [run])

  return { ...state, reload: run, setData: (data) => setState((s) => ({ ...s, data })) }
}
