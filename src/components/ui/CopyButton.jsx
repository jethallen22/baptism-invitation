import { useState } from 'react'
import { copyText } from '../../utils/download'

export function CopyButton({ text, label = 'Copy', className = 'btn btn-ghost btn-sm' }) {
  const [state, setState] = useState('idle')
  async function onClick() {
    const ok = await copyText(text)
    setState(ok ? 'copied' : 'failed')
    setTimeout(() => setState('idle'), 1800)
  }
  return (
    <button type="button" className={className} onClick={onClick} aria-live="polite">
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : label}
    </button>
  )
}
