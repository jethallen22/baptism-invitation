import { useEffect, useState } from 'react'

// Resolves when web fonts are ready (or after a timeout) so text splitting measures real glyphs.
export function useFontsReady(timeoutMs = 1500) {
  const [ready, setReady] = useState(() => document.fonts?.status === 'loaded')
  useEffect(() => {
    if (ready) return
    let done = false
    const finish = () => !done && (done = true) && setReady(true)
    document.fonts?.ready.then(finish)
    const t = setTimeout(finish, timeoutMs)
    return () => {
      done = true
      clearTimeout(t)
    }
  }, [ready, timeoutMs])
  return ready
}
