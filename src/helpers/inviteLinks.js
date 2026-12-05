import { formatCode } from './format'

export const inviteUrl = (kind, token) => `${window.location.origin}/${kind}/${token}`

export function shareText(kind, invitation, babyName) {
  const name = kind === 'invite' ? invitation.guest_name : invitation.godparent_name
  return `Dear ${name}, you are invited to ${babyName ? `${babyName}'s` : 'our son’s'} baptism. Open your invitation: ${inviteUrl(kind, invitation.token)} (code ${formatCode(invitation.invitation_code)})`
}
