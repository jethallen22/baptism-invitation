// Turn Supabase / network errors into a message that is safe and useful to show guests.
export function friendlyError(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  const code = error.code
  if (code === 'PT429' || error.status === 429) return 'Too many attempts. Please wait a few minutes and try again.'
  // Our RPCs raise readable messages with these codes; anything else stays generic.
  if (['22023', 'P0002'].includes(code) && error.message) return error.message
  if (error.message?.includes('Failed to fetch')) return 'We could not reach the server. Check your connection and try again.'
  return fallback
}
