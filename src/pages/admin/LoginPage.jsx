import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { Field } from '../../components/ui/Field'
import { LoadingState, Spinner } from '../../components/ui/States'
import { useAdminSession } from '../../hooks/useAdminSession'
import { signIn } from '../../services/admin'

export function LoginPage() {
  const { status } = useAdminSession()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (status === 'loading') return <LoadingState />
  if (status === 'admin') return <Navigate to={location.state?.from ?? '/admin'} replace />

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(email.trim(), password)
      navigate(location.state?.from ?? '/admin', { replace: true })
    } catch {
      setError('Email or password is incorrect.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main id="main" className="grid min-h-svh place-items-center px-5 py-12">
      <form onSubmit={onSubmit} className="card w-full max-w-sm space-y-5 p-8" noValidate>
        <div className="text-center">
          <p className="eyebrow">Family only</p>
          <h1 className="mt-3 text-4xl">Admin sign in</h1>
        </div>
        <Field label="Email">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </Field>
        <Field label="Password">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </Field>
        {status === 'not-admin' && <p className="text-sm text-danger">This account does not have admin access.</p>}
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy || !email || !password}>
          {busy ? <Spinner /> : 'Sign in'}
        </button>
      </form>
    </main>
  )
}
