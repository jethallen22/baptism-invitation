import { Navigate, Outlet, useLocation } from 'react-router'
import { useAdminSession } from '../../hooks/useAdminSession'
import { signOut } from '../../services/admin'
import { ErrorState, LoadingState } from '../ui/States'

// UX guard only — the real protection is RLS: non-admins get no rows back.
export function RequireAdmin() {
  const { status, session } = useAdminSession()
  const location = useLocation()

  if (status === 'loading') return <LoadingState label="Checking access…" />
  if (status === 'signed-out') return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  if (status === 'not-admin')
    return (
      <main id="main" className="px-5">
        <ErrorState
          title="No admin access"
          message={`${session.user.email} is signed in but is not an administrator.`}
          onRetry={() => signOut()}
          retryLabel="Sign out"
        />
      </main>
    )
  if (status === 'error') return <ErrorState message="Could not verify access." onRetry={() => window.location.reload()} />
  return <Outlet context={{ session }} />
}
