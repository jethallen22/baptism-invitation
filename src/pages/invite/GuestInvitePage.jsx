import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { EventDetails } from '../../components/event/EventDetails'
import { CelebrantPortrait } from '../../components/invitation/CelebrantPortrait'
import { Confirmation } from '../../components/invitation/Confirmation'
import { InvitationCard } from '../../components/invitation/InvitationCard'
import { PageShell } from '../../components/layout/PageShell'
import { ErrorState, LoadingState } from '../../components/ui/States'
import { friendlyError } from '../../helpers/errors'
import { formatEventDate } from '../../helpers/format'
import { useAsync } from '../../hooks/useAsync'
import { getEventSettings } from '../../services/event'
import { getGuestInvitation } from '../../services/invitations'
import { GuestRsvpForm } from './GuestRsvpForm'

export function GuestInvitePage() {
  const { token } = useParams()
  const { data, error, loading, reload } = useAsync(
    () => Promise.all([getGuestInvitation(token), getEventSettings()]),
    [token],
  )
  const [editing, setEditing] = useState(false)

  if (loading && !data) return <PageShell><LoadingState label="Opening your invitation…" /></PageShell>
  if (error) return <PageShell><ErrorState message={friendlyError(error)} onRetry={reload} /></PageShell>

  const [invitation, event] = data
  if (!invitation)
    return (
      <PageShell className="px-5">
        <ErrorState title="We couldn't find this invitation" message="The link may be incomplete. You can also enter your invitation code." />
        <p className="pb-20 text-center">
          <Link to="/invite" viewTransition className="btn btn-primary">Enter a code</Link>
        </p>
      </PageShell>
    )

  const rsvp = invitation.rsvp
  const showConfirmation = rsvp && !editing

  return (
    <PageShell className="px-4 pb-24 pt-8 sm:px-8 sm:pt-12">
      <div className="mx-auto max-w-6xl">
        <InvitationCard>
          <p className="font-script text-4xl text-gold sm:text-5xl">Dear {invitation.guest_name},</p>
          <p className="eyebrow mt-6">Together with our families</p>
          <CelebrantPortrait event={event} className="mt-8" />
          <h1 className="mt-4 text-5xl sm:text-7xl">{event.baby_full_name}</h1>
          <p className="mx-auto mt-5 max-w-lg text-lg text-muted">
            {event.event_description}
          </p>
          <p className="mt-6 font-serif text-2xl italic text-navy">{formatEventDate(event.baptism_date)}</p>
          <p className="text-muted">{event.church_name}</p>
        </InvitationCard>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <section aria-labelledby="details-title" className="lg:pt-4">
            <h2 id="details-title" className="mb-8 text-4xl">The celebration</h2>
            <EventDetails event={event} />
          </section>

          <div id="response" className="scroll-mt-24">
            {showConfirmation ? (
              <Confirmation
                title={rsvp.attendance_status === 'attending' ? 'We can’t wait to see you' : 'You’ll be missed'}
                message={
                  rsvp.attendance_status === 'attending'
                    ? `Your RSVP for ${rsvp.attendee_count} ${rsvp.attendee_count === 1 ? 'guest' : 'guests'} is confirmed. Thank you for celebrating with us.`
                    : 'Thank you for letting us know. We’ll hold you in our hearts on the day.'
                }
                reference={rsvp.reference_number}
                onEdit={() => setEditing(true)}
              />
            ) : (
              <GuestRsvpForm
                key={rsvp?.updated_at ?? 'new'}
                invitation={invitation}
                onSubmitted={async () => {
                  await reload()
                  setEditing(false)
                  requestAnimationFrame(() => document.getElementById('response')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
                }}
              />
            )}
          </div>
        </div>
      </div>
    </PageShell>
  )
}
