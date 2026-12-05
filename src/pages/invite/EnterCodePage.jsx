import { Link } from 'react-router'
import { PageIntro, PageShell } from '../../components/layout/PageShell'
import { CodeEntry } from '../../components/invitation/CodeEntry'
import { ROUTES } from '../../constants/routes'
import { getGuestInvitation } from '../../services/invitations'

export function GuestEnterCodePage() {
  return (
    <PageShell className="px-5 pb-24 sm:px-8">
      <PageIntro eyebrow="Guest RSVP" title="Open your invitation">
        Every invitation has a personal link. If you have a code instead, enter it below.
      </PageIntro>
      <CodeEntry lookup={getGuestInvitation} toPath={ROUTES.inviteToken} />
      <p className="mt-8 text-center text-sm text-muted">
        Invited as a godparent?{' '}
        <Link to="/godparent" viewTransition className="font-semibold text-navy underline underline-offset-4">
          Open the godparent invitation
        </Link>
      </p>
    </PageShell>
  )
}
