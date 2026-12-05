import { useId, useState } from 'react'
import { Spinner } from './States'

// Click-or-drop image picker with a live preview. The parent validates and uploads the file it receives.
export function ImageDropzone({ label, hint, optional, value, uploading, onFile, onRemove }) {
  const id = useId()
  const [over, setOver] = useState(false)

  const pick = (e) => {
    onFile(e.target.files?.[0])
    e.target.value = '' // so choosing the same file again still fires onChange
  }
  const dragProps = {
    onDragOver: (e) => {
      e.preventDefault()
      setOver(true)
    },
    onDragLeave: () => setOver(false),
    onDrop: (e) => {
      e.preventDefault()
      setOver(false)
      if (!uploading) onFile(e.dataTransfer.files?.[0])
    },
  }
  // Rendered inside whichever label is showing, so the label is the click target and shows keyboard focus.
  const input = (
    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      onChange={pick}
      disabled={uploading}
      aria-labelledby={`${id}-label`}
      aria-describedby={hint ? `${id}-hint` : undefined}
      className="sr-only"
    />
  )
  const focusRing = 'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-dusty has-[:focus-visible]:ring-offset-2'

  return (
    <div>
      <p id={`${id}-label`} className="field-label">
        {label}
        {optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
      </p>

      {value ? (
        <div
          {...dragProps}
          className={`flex items-center gap-4 rounded-xl border p-3 transition-colors ${over ? 'border-navy bg-champagne/50' : 'border-beige bg-ivory'}`}
        >
          <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-champagne">
            <img src={value} alt="Current image" className="size-full object-cover" />
            {uploading && (
              <span className="absolute inset-0 grid place-items-center bg-navy/50 text-ivory">
                <Spinner />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-navy">{uploading ? 'Uploading…' : 'Image added'}</p>
            {hint && <p id={`${id}-hint`} className="text-xs text-muted">{hint}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              <label className={`btn btn-ghost btn-sm cursor-pointer ${focusRing}`}>
                Replace
                {input}
              </label>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onRemove} disabled={uploading}>
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label
          {...dragProps}
          className={`flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${focusRing} ${
            over ? 'border-navy bg-champagne/50' : 'border-beige bg-ivory [@media(hover:hover)]:hover:border-dusty-deep'
          }`}
        >
          {input}
          {uploading ? (
            <>
              <Spinner className="text-navy" />
              <span className="text-sm text-muted">Uploading…</span>
            </>
          ) : (
            <>
              <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-champagne text-navy">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="16" rx="2.5" />
                  <circle cx="8.5" cy="9.5" r="1.6" />
                  <path d="m21 16-5-5-9 9" />
                </svg>
              </span>
              <span className="text-sm">
                <span className="font-semibold text-navy underline underline-offset-4">Click to upload</span> or drag an image here
              </span>
              {hint && <span id={`${id}-hint`} className="text-xs text-muted">{hint}</span>}
            </>
          )}
        </label>
      )}
    </div>
  )
}
