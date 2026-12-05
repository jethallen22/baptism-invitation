import { useState } from 'react'
import { useNavigate } from 'react-router'
import { friendlyError } from '../../helpers/errors'
import { Field } from '../ui/Field'
import { Spinner } from '../ui/States'

// Looks up an invitation by its printed code, then moves to the personal link.
export function CodeEntry({ lookup, toPath, label = 'Invitation code' }) {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    const value = code.trim()
    if (value.replace(/[^a-z0-9]/gi, '').length < 8) {
      setError('Codes are 8 characters, like ABCD-2345.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const invitation = await lookup(value)
      if (!invitation) setError('We could not find that code. Please check it and try again.')
      else navigate(toPath(invitation.token), { viewTransition: true })
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card mx-auto max-w-md p-6 sm:p-8">
      <Field label={label} error={error} hint="Found on your invitation message.">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
          maxLength={12}
          placeholder="ABCD-2345"
          className="text-center font-serif text-2xl tracking-[0.3em]"
        />
      </Field>
      <button type="submit" className="btn btn-primary mt-6 w-full" disabled={busy}>
        {busy ? <Spinner /> : 'Open my invitation'}
      </button>
    </form>
  )
}
