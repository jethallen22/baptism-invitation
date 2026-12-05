import { CornerFlourish, Ornament } from '../ui/Ornament'

// Paper card used at the top of the guest and godparent invitations.
export function InvitationCard({ children, className = '' }) {
  return (
    <div
      className={`invitation-unfold relative overflow-hidden rounded-[18px] border border-beige bg-[#fffdf8] px-6 py-12 text-center shadow-[0_30px_60px_-30px_rgba(38,56,74,.35)] sm:px-12 sm:py-16 ${className}`}
    >
      <CornerFlourish className="absolute left-3 top-3 size-14 sm:size-20" />
      <CornerFlourish className="absolute right-3 top-3 size-14 -scale-x-100 sm:size-20" />
      <CornerFlourish className="absolute bottom-3 left-3 size-14 -scale-y-100 sm:size-20" />
      <CornerFlourish className="absolute bottom-3 right-3 size-14 -scale-100 sm:size-20" />
      <div className="relative">{children}</div>
      <Ornament className="relative mx-auto mt-8" />
    </div>
  )
}
