// Fine-line divider: two hairlines meeting at a small cross inside a droplet.
export function Ornament({ className = '' }) {
  return (
    <svg viewBox="0 0 240 24" className={`h-6 w-48 text-gold ${className}`} aria-hidden="true" fill="none">
      <path d="M8 12h86M146 12h86" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="98" cy="12" r="1.4" fill="currentColor" />
      <circle cx="142" cy="12" r="1.4" fill="currentColor" />
      <path d="M120 3c4 5 7 8.5 7 12a7 7 0 0 1-14 0c0-3.5 3-7 7-12z" stroke="currentColor" strokeWidth="0.9" />
      <path d="M120 11v8M117 14h6" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  )
}

export function CornerFlourish({ className = '' }) {
  return (
    <svg viewBox="0 0 80 80" className={`text-gold ${className}`} aria-hidden="true" fill="none">
      <path d="M4 76V30C4 15 15 4 30 4h46" stroke="currentColor" strokeWidth="0.8" />
      <path d="M12 76V36c0-13 11-24 24-24h40" stroke="currentColor" strokeWidth="0.5" opacity="0.6" />
      <path
        d="M22 22c6 0 10 4 10 10-6 0-10-4-10-10zM22 22c0-6 4-10 10-10 0 6-4 10-10 10z"
        stroke="currentColor"
        strokeWidth="0.7"
      />
    </svg>
  )
}
