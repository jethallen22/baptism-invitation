import { LIMITS } from '../constants/limits'
import { supabase } from '../lib/supabase'
import { resizeImage } from '../utils/resizeImage'
import { PHOTO_BUCKET, withSignedUrls } from './photos'

function check({ data, error }) {
  if (error) throw error
  return data
}

const one = (embedded) => (Array.isArray(embedded) ? embedded[0] ?? null : embedded ?? null)

// ── Auth ──
export const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password }).then(check)
export const signOut = () => supabase.auth.signOut()

export async function isCurrentUserAdmin(userId) {
  const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle()
  if (error) throw error
  return Boolean(data)
}

// ── Overview ──
async function count(table, filter) {
  let q = supabase.from(table).select('id', { count: 'exact', head: true })
  if (filter) q = filter(q)
  const { count: n, error } = await q
  if (error) throw error
  return n ?? 0
}

export const PHOTO_TREND_DAYS = 14

export async function getOverview() {
  const photosSince = new Date(Date.now() - PHOTO_TREND_DAYS * 86_400_000).toISOString()
  const [
    guestInvites,
    declined,
    pending,
    godparentInvites,
    godparentsAccepted,
    godparentsDeclined,
    photos,
    rsvps,
    recentPhotos,
    gifts,
  ] = await Promise.all([
    count('guest_invitations'),
    count('guest_invitations', (q) => q.eq('invitation_status', 'declined')),
    count('guest_invitations', (q) => q.eq('invitation_status', 'pending')),
    count('godparent_invitations'),
    count('godparent_invitations', (q) => q.eq('invitation_status', 'accepted')),
    count('godparent_invitations', (q) => q.eq('invitation_status', 'declined')),
    count('photobooth_photos'),
    supabase
      .from('guest_rsvps')
      .select('id, respondent_name, attendance_status, attendee_count, submitted_at')
      .order('submitted_at', { ascending: false })
      .then(check),
    supabase.from('photobooth_photos').select('created_at').gte('created_at', photosSince).then(check),
    supabase.from('gift_items').select('gift_status').then(check),
  ])
  const giftStatus = { available: 0, reserved: 0, fulfilled: 0 }
  gifts.forEach((g) => (giftStatus[g.gift_status] += 1))
  return {
    guestInvites,
    guestRsvps: rsvps.length,
    confirmedAttendees: rsvps.reduce((sum, r) => sum + (r.attendance_status === 'attending' ? r.attendee_count : 0), 0),
    attending: rsvps.filter((r) => r.attendance_status === 'attending').length,
    declined,
    pending,
    rsvps,
    godparentInvites,
    godparentsAccepted,
    godparentsDeclined,
    photos,
    recentPhotoDates: recentPhotos.map((p) => p.created_at),
    giftStatus,
    giftTotal: gifts.length,
    fetchedAt: new Date(),
  }
}

// ── Guests ──
export async function listGuests() {
  const rows = check(
    await supabase.from('guest_invitations').select('*, guest_rsvps(*)').order('created_at', { ascending: false }),
  )
  return rows.map(({ guest_rsvps, ...inv }) => ({ ...inv, rsvp: one(guest_rsvps) }))
}

export const createGuestInvitation = (values) =>
  supabase.from('guest_invitations').insert(values).select().single().then(check)

export const updateGuestInvitation = (id, values) =>
  supabase.from('guest_invitations').update(values).eq('id', id).select().single().then(check)

export const deleteGuestInvitation = (id) => supabase.from('guest_invitations').delete().eq('id', id).then(check)

export const updateGuestRsvp = (id, values) =>
  supabase.from('guest_rsvps').update(values).eq('id', id).select().single().then(check)

// ── Godparents ──
export async function listGodparents() {
  const rows = check(
    await supabase
      .from('godparent_invitations')
      .select('*, godparent_rsvps(*)')
      .order('created_at', { ascending: false }),
  )
  return rows.map(({ godparent_rsvps, ...inv }) => ({ ...inv, rsvp: one(godparent_rsvps) }))
}

export const createGodparentInvitation = (values) =>
  supabase.from('godparent_invitations').insert(values).select().single().then(check)

export const updateGodparentInvitation = (id, values) =>
  supabase.from('godparent_invitations').update(values).eq('id', id).select().single().then(check)

export const updateGodparentRsvp = (id, values) =>
  supabase.from('godparent_rsvps').update(values).eq('id', id).select().single().then(check)

export const deleteGodparentInvitation = (id) => supabase.from('godparent_invitations').delete().eq('id', id).then(check)

// ── Photos ──
export async function listAllPhotos() {
  const rows = check(await supabase.from('photobooth_photos').select('*').order('created_at', { ascending: false }))
  return withSignedUrls(rows)
}

export const setPhotoApproved = (id, isApproved) =>
  supabase.from('photobooth_photos').update({ is_approved: isApproved }).eq('id', id).then(check)

export async function deletePhoto(photo) {
  const { error } = await supabase.storage.from(PHOTO_BUCKET).remove([photo.storage_path])
  if (error) throw error
  check(await supabase.from('photobooth_photos').delete().eq('id', photo.id))
}

// ── Gifts & payments ──
export const listContributions = () =>
  supabase
    .from('gift_contributions')
    .select('*, gift_items(name)')
    .order('created_at', { ascending: false })
    .then(check)

export const updateContribution = (id, values) =>
  supabase.from('gift_contributions').update(values).eq('id', id).then(check)

export const saveGift = (id, values) =>
  (id ? supabase.from('gift_items').update(values).eq('id', id) : supabase.from('gift_items').insert(values))
    .select()
    .single()
    .then(check)

export const deleteGift = (id) => supabase.from('gift_items').delete().eq('id', id).then(check)

// ── Celebrant gallery ──
export const saveCelebrantPhoto = (id, values) =>
  (id ? supabase.from('celebrant_photos').update(values).eq('id', id) : supabase.from('celebrant_photos').insert(values))
    .select()
    .single()
    .then(check)

export const deleteCelebrantPhoto = (id) => supabase.from('celebrant_photos').delete().eq('id', id).then(check)

export const listAllPaymentOptions = () =>
  supabase.from('payment_options').select('*').order('sort_order').then(check)

export const savePaymentOption = (id, values) =>
  (id ? supabase.from('payment_options').update(values).eq('id', id) : supabase.from('payment_options').insert(values))
    .select()
    .single()
    .then(check)

export const deletePaymentOption = (id) => supabase.from('payment_options').delete().eq('id', id).then(check)

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg' }

// Resizes large photos, uploads to a public bucket and returns its public URL.
export async function uploadPublicImage(bucket, file) {
  const img = await resizeImage(file)
  if (img.size > LIMITS.imageMaxBytes) throw new Error('This image is still over 5 MB after resizing. Please choose a smaller one.')
  const path = `${crypto.randomUUID()}.${EXT[img.type] ?? 'jpg'}`
  const { error } = await supabase.storage.from(bucket).upload(path, img, { contentType: img.type })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}
