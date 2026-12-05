// Mirror the database CHECK constraints so the UI fails early with friendly messages.
export const LIMITS = {
  nameMax: 120,
  emailMax: 254,
  phoneMax: 32,
  messageMax: 1000,
  dietaryMax: 300,
  attendeesMax: 20,
  photoMaxBytes: 8 * 1024 * 1024,
  imageMaxBytes: 5 * 1024 * 1024,
  imageTypes: ['image/jpeg', 'image/png', 'image/webp'],
}
