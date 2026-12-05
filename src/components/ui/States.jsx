export function Spinner({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-5 rounded-full border-2 border-current border-r-transparent ${className}`}
      style={{ animation: 'spin 700ms linear infinite' }}
    />
  )
}

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-20 text-muted">
      <Spinner className="text-gold" />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', message, onRetry, retryLabel = 'Try again' }) {
  return (
    <div role="alert" className="mx-auto max-w-md py-16 text-center">
      <h2 className="text-3xl">{title}</h2>
      {message && <p className="mt-3 text-muted">{message}</p>}
      {onRetry && (
        <button type="button" className="btn btn-ghost mt-6" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, message, children }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-dashed border-beige px-6 py-14 text-center">
      <h3 className="text-2xl">{title}</h3>
      {message && <p className="mt-2 text-muted">{message}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
