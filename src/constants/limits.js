// Mirror the database CHECK constraints so the UI fails early with friendly messages.
export const LIMITS = {
  nameMax: 120,
  emailMax: 254,
  phoneMax: 32,
  messageMax: 1000,
  attendeesMax: 20,
  photoMaxBytes: 8 * 1024 * 1024,
  imageMaxBytes: 5 * 1024 * 1024,
  imageSourceMaxBytes: 25 * 1024 * 1024, // JPEG/WebP before resizeImage shrinks them
  imageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  galleryMin: 3, // the homepage carousel needs at least this many photos to form a ring
  galleryMax: 12, // each photo is drawn as 8 image slices, so keep the ring light on phones
  captionMax: 80,
  altMax: 200,
}
