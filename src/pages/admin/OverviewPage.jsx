import { Link } from 'react-router'
import { AreaTrend } from '../../components/charts/AreaTrend'
import { ChartCard } from '../../components/charts/ChartCard'
import { ColumnChart } from '../../components/charts/ColumnChart'
import { CountUp } from '../../components/charts/CountUp'
import { Meter } from '../../components/charts/Meter'
import { SegmentedBar } from '../../components/charts/SegmentedBar'
import { AdminHeader } from '../../components/layout/AdminLayout'
import { ErrorState, LoadingState } from '../../components/ui/States'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { SERIES } from '../../constants/charts'
import { GUEST_STATUS } from '../../constants/statuses'
import { countsByDay, cumulativeByDay, daysUntil, percent } from '../../helpers/dashboard'
import { friendlyError } from '../../helpers/errors'
import { formatDateTime, formatEventDate } from '../../helpers/format'
import { useAsync } from '../../hooks/useAsync'
import { getOverview, PHOTO_TREND_DAYS } from '../../services/admin'
import { getEventSettings } from '../../services/event'

const dayLabel = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const fullDay = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
const parts = (entries) => entries.map(([key, label, value], i) => ({ key, label, value, ...SERIES[i] }))

// Cards rise in reading order; gaps shrink as the page fills so it lands as one wave.
const DELAYS = [0, 70, 130, 180, 220, 250, 275, 295, 310]

function Tile({ label, delay, to, children }) {
  const className = `viz-rise card block p-5 ${to ? 'transition-transform duration-200 [@media(hover:hover)]:hover:-translate-y-0.5' : ''}`
  const style = { '--viz-delay': `${delay}ms` }
  const body = (
    <>
      <p className="text-xs font-semibold text-muted">{label}</p>
      {children}
    </>
  )
  return to ? (
    <Link to={to} className={className} style={style}>
      {body}
    </Link>
  ) : (
    <div className={className} style={style}>
      {body}
    </div>
  )
}

function Figure({ children }) {
  return <p className="mt-2 font-sans text-4xl font-semibold leading-none tracking-tight text-navy">{children}</p>
}

function CardLink({ to, children }) {
  return (
    <Link to={to} className="inline-flex min-h-8 shrink-0 items-center text-xs font-semibold text-dusty-deep underline-offset-4 hover:underline">
      {children}
    </Link>
  )
}

function Empty({ children }) {
  return <p className="rounded-xl border border-dashed border-beige px-4 py-8 text-center text-sm text-muted">{children}</p>
}

export function OverviewPage() {
  const { data, error, loading, reload } = useAsync(() => Promise.all([getOverview(), getEventSettings()]), [])
  if (loading && !data) return <LoadingState />
  if (error) return <ErrorState message={friendlyError(error)} onRetry={reload} />

  const [o, event] = data
  const answered = o.guestInvites - o.pending
  const attendingInvites = o.guestInvites - o.pending - o.declined
  const godparentsWaiting = o.godparentInvites - o.godparentsAccepted - o.godparentsDeclined
  const claimed = o.giftStatus.reserved + o.giftStatus.fulfilled
  const days = daysUntil(event.baptism_date)

  const attendees = cumulativeByDay(
    o.rsvps.filter((r) => r.attendance_status === 'attending').map((r) => ({ date: r.submitted_at, value: r.attendee_count })),
  )
  const photosByDay = countsByDay(o.recentPhotoDates, PHOTO_TREND_DAYS).map((d) => ({
    label: String(d.date.getDate()),
    full: fullDay(d.date),
    value: d.value,
  }))
  const recentPhotos = photosByDay.reduce((sum, d) => sum + d.value, 0)
  const guestParts = parts([
    ['attending', 'Attending', attendingInvites],
    ['pending', 'Awaiting reply', o.pending],
    ['declined', 'Unable to attend', o.declined],
  ])
  const giftParts = parts([
    ['fulfilled', 'Fulfilled', o.giftStatus.fulfilled],
    ['reserved', 'Reserved', o.giftStatus.reserved],
    ['available', 'Still available', o.giftStatus.available],
  ])

  return (
    <>
      <AdminHeader
        title="Overview"
        description={`Live from the database · updated ${o.fetchedAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`}
        actions={
          <button type="button" className="btn btn-ghost btn-sm" onClick={reload} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        }
      />

      {/* While refreshing, the previous numbers stay in place, dimmed, instead of flashing a loader. */}
      <div className={`grid gap-4 transition-opacity duration-300 sm:grid-cols-2 xl:grid-cols-4 ${loading ? 'opacity-60' : ''}`}>
        <ChartCard
          title="Guests attending"
          subtitle="Running total of people, by the day each RSVP first arrived"
          delay={DELAYS[0]}
          className="sm:col-span-2 xl:row-span-2"
          action={<CardLink to="/admin/guests">Guest list</CardLink>}
          table={{ columns: ['Day', 'People attending'], rows: attendees.map((d) => [dayLabel(d.date), d.value]) }}
        >
          <p className="-mt-2 font-sans text-6xl font-semibold leading-none tracking-tight text-navy sm:text-7xl">
            <CountUp value={o.confirmedAttendees} delay={DELAYS[0] + 160} />
          </p>
          <p className="mt-2 text-sm text-muted">
            {attendingInvites} {attendingInvites === 1 ? 'household' : 'households'} attending · {answered} of {o.guestInvites} invitations answered
          </p>
          <div className="mt-6">
            {attendees.length ? (
              <AreaTrend data={attendees} valueLabel="People attending" />
            ) : (
              <Empty>The chart starts with the first RSVP.</Empty>
            )}
          </div>
        </ChartCard>

        <Tile label="Response rate" delay={DELAYS[1]} to="/admin/guests">
          <Figure>
            <CountUp value={o.guestInvites ? Math.round((answered / o.guestInvites) * 100) : 0} suffix="%" delay={DELAYS[1] + 160} />
          </Figure>
          <div className="mt-4">
            <Meter value={answered} max={o.guestInvites} label={`${answered} of ${o.guestInvites} invitations answered`} />
          </div>
          <p className="mt-2 text-xs text-muted">
            {answered} of {o.guestInvites} invitations answered
          </p>
        </Tile>

        <Tile label={days !== null && days < 0 ? 'Since the baptism' : 'Until the baptism'} delay={DELAYS[2]} to="/admin/settings">
          <Figure>
            {days === 0 ? (
              'Today'
            ) : days === null ? (
              '—'
            ) : (
              <CountUp value={Math.abs(days)} suffix={Math.abs(days) === 1 ? ' day' : ' days'} delay={DELAYS[2] + 160} />
            )}
          </Figure>
          <p className="mt-3 text-xs text-muted">{formatEventDate(event.baptism_date)}</p>
        </Tile>

        <Tile label="Godparents confirmed" delay={DELAYS[3]} to="/admin/godparents">
          <Figure>
            <CountUp value={o.godparentsAccepted} delay={DELAYS[3] + 160} />
            <span className="ml-1.5 text-lg font-medium text-muted">of {o.godparentInvites}</span>
          </Figure>
          <div className="mt-4">
            <Meter
              value={o.godparentsAccepted}
              max={o.godparentInvites}
              label={`${o.godparentsAccepted} of ${o.godparentInvites} godparents accepted`}
            />
          </div>
          <p className="mt-2 text-xs text-muted">
            {godparentsWaiting} awaiting · {o.godparentsDeclined} declined
          </p>
        </Tile>

        <Tile label="Photobooth photos" delay={DELAYS[4]} to="/admin/photos">
          <Figure>
            <CountUp value={o.photos} delay={DELAYS[4] + 160} />
          </Figure>
          <p className="mt-3 text-xs text-muted">
            {recentPhotos} in the last {PHOTO_TREND_DAYS} days
          </p>
        </Tile>

        <ChartCard
          title="Guest responses"
          subtitle={`${o.guestInvites} invitations sent`}
          delay={DELAYS[5]}
          className="sm:col-span-2"
          action={<CardLink to="/admin/guests">Manage</CardLink>}
          table={{ columns: ['Response', 'Invitations', 'Share'], rows: guestParts.map((p) => [p.label, p.value, percent(p.value, o.guestInvites)]) }}
        >
          {o.guestInvites ? <SegmentedBar parts={guestParts} label="Guest responses" /> : <Empty>No invitations yet.</Empty>}
        </ChartCard>

        <ChartCard
          title="Gift registry"
          subtitle={`${claimed} of ${o.giftTotal} gifts claimed`}
          delay={DELAYS[6]}
          className="sm:col-span-2"
          action={<CardLink to="/admin/gifts">Manage</CardLink>}
          table={{ columns: ['Status', 'Gifts', 'Share'], rows: giftParts.map((p) => [p.label, p.value, percent(p.value, o.giftTotal)]) }}
        >
          {o.giftTotal ? <SegmentedBar parts={giftParts} label="Gift registry" /> : <Empty>No gifts on the wishlist yet.</Empty>}
        </ChartCard>

        <ChartCard
          title="Photobooth uploads"
          subtitle={`Photos per day, last ${PHOTO_TREND_DAYS} days`}
          delay={DELAYS[7]}
          className="sm:col-span-2"
          action={<CardLink to="/admin/photos">Review</CardLink>}
          table={{ columns: ['Day', 'Photos'], rows: photosByDay.map((d) => [d.full, d.value]) }}
        >
          <ColumnChart data={photosByDay} valueLabel="Photos" />
        </ChartCard>

        <ChartCard
          title="Latest RSVPs"
          subtitle="Most recent first"
          delay={DELAYS[8]}
          className="sm:col-span-2"
          action={<CardLink to="/admin/guests">See all</CardLink>}
        >
          {o.rsvps.length ? (
            <ul className="divide-y divide-beige/60">
              {o.rsvps.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-charcoal">{r.respondent_name}</p>
                    <p className="text-xs text-muted">{formatDateTime(r.submitted_at)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {r.attendance_status === 'attending' && (
                      <span className="text-sm font-semibold tabular-nums text-charcoal">
                        {r.attendee_count} {r.attendee_count === 1 ? 'guest' : 'guests'}
                      </span>
                    )}
                    <StatusBadge status={r.attendance_status} map={GUEST_STATUS} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No RSVPs yet. They’ll appear here as guests reply.</Empty>
          )}
        </ChartCard>
      </div>
    </>
  )
}
