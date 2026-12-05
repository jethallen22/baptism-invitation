const MESSAGES = {
  insecure: {
    title: 'Camera needs a secure connection',
    body: 'Open this page over https (the live site) to use the photobooth.',
  },
  denied: {
    title: 'Camera access is blocked',
    body: 'Allow camera access in your browser’s site settings, then try again.',
  },
  notfound: { title: 'No camera found', body: 'Connect a camera or try another device.' },
  busy: { title: 'Camera is busy', body: 'Close other apps or tabs using the camera, then try again.' },
  unknown: { title: 'Camera could not start', body: 'Please try again.' },
}

export function CameraMessage({ error, onRetry }) {
  const m = MESSAGES[error] ?? MESSAGES.unknown
  return (
    <div role="alert" className="max-w-sm px-6 text-center text-ivory">
      <p className="font-serif text-3xl">{m.title}</p>
      <p className="mt-2 text-sm text-ivory/75">{m.body}</p>
      {error !== 'insecure' && (
        <button type="button" className="btn btn-light mt-6" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
