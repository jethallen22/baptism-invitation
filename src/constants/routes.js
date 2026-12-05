export const ROUTES = {
  home: '/',
  invite: '/invite',
  inviteToken: (token) => `/invite/${encodeURIComponent(token)}`,
  godparent: '/godparent',
  godparentToken: (token) => `/godparent/${encodeURIComponent(token)}`,
  photobooth: '/photobooth',
  gallery: '/photobooth/gallery',
  gifts: '/gifts',
  admin: '/admin',
  adminLogin: '/admin/login',
}

export const PUBLIC_NAV = [
  { to: '/', label: 'Home' },
  { to: '/invite', label: 'RSVP' },
  { to: '/photobooth', label: 'Photobooth' },
  { to: '/gifts', label: 'Gifts' },
]
