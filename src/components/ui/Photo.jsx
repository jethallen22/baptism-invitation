import { useState } from 'react'

// Image with a soft painted fallback so a missing placeholder never leaves an empty hole.
export function Photo({ src, alt, className = '', imgClassName = '', priority = false }) {
  const [failed, setFailed] = useState(!src)
  const position = /\babsolute\b/.test(className) ? '' : 'relative'
  return (
    <div className={`${position} overflow-hidden bg-champagne ${className}`}>
      {failed ? (
        <div
          data-photo-inner
          role="img"
          aria-label={alt}
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(120% 80% at 30% 20%, #fffdf9 0%, transparent 60%), radial-gradient(90% 70% at 80% 90%, rgba(169,187,203,.55) 0%, transparent 70%), linear-gradient(160deg, #E9DDC8, #D8C8B4)',
          }}
        />
      ) : (
        <img
          data-photo-inner
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          className={`absolute inset-0 size-full object-cover ${imgClassName}`}
        />
      )}
    </div>
  )
}
