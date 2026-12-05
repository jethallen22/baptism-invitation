import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { EventDetails } from '../../components/event/EventDetails'
import { CelebrantPortrait } from '../../components/invitation/CelebrantPortrait'
import { Confirmation } from '../../components/invitation/Confirmation'
import { InvitationCard } from '../../components/invitation/InvitationCard'
import { PageShell } from '../../components/layout/PageShell'
import { ErrorState, LoadingState } from '../../components/ui/States'
import { friendlyError } from '../../helpers/errors'
import { useAsync } from '../../hooks/useAsync'
import { getEventSettings } from '../../services/event'
import { getGodparentInvitation } from '../../services/invitations'
import { GodparentRsvpForm } from './GodparentRsvpForm'

const ROLE_MESSAGE =
  'Being a godparent is more than a title. It is a promise to guide, support, and be part of a child’s journey as he grows in faith, love, and kindness. We would be honored to have you take this special role in our little boy’s life.'

export function GodparentInvitePage() {
  const { token } = useParams()
  const { data, error, loading, reload } = useAsync(
    () => Promise.all([getGodparentInvitation(token), getEventSettings()]),
    [token],
  )
  const [editing, setEditing] = useState(false)

  if (loading && !data) return <PageShell><LoadingState label="Opening your invitation…" /></PageShell>
  if (error) return <PageShell><ErrorState message={friendlyError(error)} onRetry={reload} /></PageShell>

  const [invitation, event] = data
  if (!invitation)
    return (
      <PageShell className="px-5">
        <ErrorState title="We couldn't find this invitation" message="The link may be incomplete. You can also enter your godparent code." />
        <p className="pb-20 text-center">
          <Link to="/godparent" viewTransition className="btn btn-primary">Enter a code</Link>
        </p>
      </PageShell>
    )

  const rsvp = invitation.rsvp
  const firstName = invitation.godparent_name.split(' ')[0]

  return (
    <PageShell className="bg-[radial-gradient(80%_50%_at_50%_0%,rgba(169,187,203,.28),transparent)] px-4 pb-24 pt-8 sm:px-8 sm:pt-12">
      <div className="mx-auto max-w-3xl">
        <InvitationCard>
          <p className="eyebrow">For {invitation.godparent_name}</p>
          <CelebrantPortrait event={event} showName className="mt-8" />
          <h1 className="mx-auto mt-5 max-w-xl text-5xl sm:text-6xl">
            Would You Be Part of His Journey of Faith?
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-charcoal">{ROLE_MESSAGE}</p>
          {invitation.personal_message && (
            <blockquote className="mx-auto mt-8 max-w-lg border-t border-beige pt-8">
              <p className="font-script text-3xl leading-snug text-navy sm:text-4xl">Dear {firstName},</p>
              <p className="mt-3 font-serif text-xl italic leading-relaxed text-charcoal">{invitation.personal_message}</p>
            </blockquote>
          )}
          <p className="mt-8 font-serif text-lg text-muted">With love, the family of {event.baby_name}</p>
        </InvitationCard>

        <div id="response" className="mt-12 scroll-mt-24">
          {rsvp && !editing ? (
            <Confirmation
              title={rsvp.response_status === 'accepted' ? `Thank you, ${firstName}` : 'Thank you for telling us'}
              message={
                rsvp.response_status === 'accepted'
                  ? `Our hearts are full. We are so grateful you will walk beside ${event.baby_name} in faith.`
                  : 'We understand completely, and we are grateful for your love and prayers.'
              }
              reference={rsvp.reference_number}
              onEdit={() => setEditing(true)}
            />
          ) : (
            <GodparentRsvpForm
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

        <section aria-labelledby="gp-details" className="mt-16">
          <h2 id="gp-details" className="mb-8 text-4xl">Baptism details</h2>
          <EventDetails event={event} />
        </section>
      </div>
    </PageShell>
  )
}
