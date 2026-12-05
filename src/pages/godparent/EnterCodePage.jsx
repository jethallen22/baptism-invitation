import { PageIntro, PageShell } from '../../components/layout/PageShell'
import { CodeEntry } from '../../components/invitation/CodeEntry'
import { ROUTES } from '../../constants/routes'
import { getGodparentInvitation } from '../../services/invitations'

export function GodparentEnterCodePage() {
  return (
    <PageShell className="px-5 pb-24 sm:px-8">
      <PageIntro eyebrow="For our godparents" title="A very special invitation">
        Enter the code from your personal invitation to read our letter and send your answer.
      </PageIntro>
      <CodeEntry lookup={getGodparentInvitation} toPath={ROUTES.godparentToken} label="Godparent code" />
    </PageShell>
  )
}
