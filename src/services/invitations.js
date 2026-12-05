import { supabase } from '../lib/supabase'

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw error
  return data
}

export const getGuestInvitation = (key) => rpc('get_guest_invitation', { p_key: key })

export const submitGuestRsvp = (token, v) =>
  rpc('submit_guest_rsvp', {
    p_token: token,
    p_full_name: v.fullName,
    p_email: v.email,
    p_contact_number: v.contactNumber,
    p_attendance_status: v.attendanceStatus,
    p_attendee_count: v.attendanceStatus === 'attending' ? Number(v.attendeeCount) : 0,
    p_additional_guest_names:
      v.attendanceStatus === 'attending' ? v.additionalGuests.slice(0, Number(v.attendeeCount) - 1) : [],
    p_dietary_restrictions: v.dietaryRestrictions || null,
    p_message: v.message || null,
  })

export const getGodparentInvitation = (key) => rpc('get_godparent_invitation', { p_key: key })

export const submitGodparentRsvp = (token, v) =>
  rpc('submit_godparent_rsvp', {
    p_token: token,
    p_full_name: v.fullName,
    p_email: v.email,
    p_contact_number: v.contactNumber,
    p_response_status: v.responseStatus,
    p_message: v.message || null,
  })

export const getPublicGodparents = () => rpc('get_public_godparents', {})
