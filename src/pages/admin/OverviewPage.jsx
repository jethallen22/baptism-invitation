import { Link } from 'react-router'
import { AdminHeader } from '../../components/layout/AdminLayout'
import { ErrorState, LoadingState } from '../../components/ui/States'
import { friendlyError } from '../../helpers/errors'
import { useAsync } from '../../hooks/useAsync'
import { getOverview } from '../../services/admin'

function Stat({ label, value, to, note }) {
  const body = (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">{label}</p>
      <p className="mt-3 font-serif text-5xl leading-none text-navy">{value}</p>
      {note && <p className="mt-2 text-xs text-muted">{note}</p>}
    </>
  )
  return to ? (
    <Link to={to} className="card block p-5 transition-transform duration-200 hover:-translate-y-0.5">
      {body}
    </Link>
  ) : (
    <div className="card p-5">{body}</div>
  )
}

export function OverviewPage() {
  const { data, error, loading, reload } = useAsync(() => getOverview(), [])
  if (loading) return <LoadingState />
  if (error) return <ErrorState message={friendlyError(error)} onRetry={reload} />
  const g = data.giftStatus
  return (
    <>
      <AdminHeader title="Overview" description="Live totals from the database." />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <Stat label="Guest invitations" value={data.guestInvites} to="/admin/guests" />
        <Stat label="Guest RSVPs" value={data.guestRsvps} to="/admin/guests" />
        <Stat label="Confirmed attendees" value={data.confirmedAttendees} note="Total people attending" />
        <Stat label="Declined" value={data.declined} />
        <Stat label="Pending responses" value={data.pending} />
        <Stat label="Godparent invitations" value={data.godparentInvites} to="/admin/godparents" />
        <Stat label="Confirmed godparents" value={data.godparentsAccepted} to="/admin/godparents" />
        <Stat label="Photobooth photos" value={data.photos} to="/admin/photos" />
        <Stat
          label="Gift wishlist"
          value={`${g.available}/${data.giftTotal}`}
          note={`${g.available} available · ${g.reserved} reserved · ${g.fulfilled} fulfilled`}
          to="/admin/gifts"
        />
      </div>
    </>
  )
}
