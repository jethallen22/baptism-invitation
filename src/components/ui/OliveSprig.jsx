// Delicate line-drawn olive sprig used as a quiet floral accent.
export function OliveSprig({ className = '' }) {
  return (
    <svg viewBox="0 0 120 220" className={`text-sage-deep ${className}`} aria-hidden="true" fill="none">
      <path d="M58 214C62 160 64 100 78 8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <g stroke="currentColor" strokeWidth="0.9" fill="currentColor" fillOpacity="0.12">
        <path d="M60 180c-18-2-30-12-32-26 16 2 28 12 32 26z" />
        <path d="M61 164c6-17 18-26 32-26-4 15-16 24-32 26z" />
        <path d="M63 134c-18-3-29-13-30-27 16 3 27 13 30 27z" />
        <path d="M65 116c7-16 19-24 33-23-5 14-17 22-33 23z" />
        <path d="M68 86c-17-4-27-15-27-29 15 4 25 15 27 29z" />
        <path d="M71 68c8-15 20-22 34-20-6 13-19 20-34 20z" />
        <path d="M75 38c-14-6-21-17-20-30 13 6 20 17 20 30z" />
      </g>
    </svg>
  )
}
