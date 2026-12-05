import { useCallback, useEffect, useRef, useState } from 'react'

const ERROR_BY_NAME = {
  NotAllowedError: 'denied',
  SecurityError: 'denied',
  NotFoundError: 'notfound',
  OverconstrainedError: 'notfound',
  NotReadableError: 'busy',
  AbortError: 'busy',
}

// status: 'idle' | 'starting' | 'ready' | 'error'; error: 'insecure' | 'denied' | 'notfound' | 'busy' | 'unknown'
export function useCamera() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [state, setState] = useState({ status: 'idle', error: null })
  const [facingMode, setFacingMode] = useState('user')
  const [canSwitch, setCanSwitch] = useState(false)

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const start = useCallback(
    async (mode = 'user') => {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setState({ status: 'error', error: 'insecure' })
        return
      }
      stop()
      setState({ status: 'starting', error: null })
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: mode }, width: { ideal: 1920 }, height: { ideal: 1440 } },
          audio: false,
        })
        streamRef.current = stream
        const video = videoRef.current
        video.srcObject = stream
        await video.play()
        const devices = await navigator.mediaDevices.enumerateDevices()
        setCanSwitch(devices.filter((d) => d.kind === 'videoinput').length > 1)
        setFacingMode(mode)
        setState({ status: 'ready', error: null })
      } catch (err) {
        stop()
        setState({ status: 'error', error: ERROR_BY_NAME[err?.name] ?? 'unknown' })
      }
    },
    [stop],
  )

  useEffect(() => stop, [stop])

  const switchCamera = useCallback(() => start(facingMode === 'user' ? 'environment' : 'user'), [facingMode, start])

  return { videoRef, ...state, facingMode, canSwitch, start, stop, switchCamera }
}
