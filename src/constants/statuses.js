export const GUEST_STATUS = {
  pending: { label: 'Pending', tone: 'neutral' },
  attending: { label: 'Attending', tone: 'positive' },
  declined: { label: 'Unable to attend', tone: 'negative' },
}

export const GODPARENT_STATUS = {
  pending: { label: 'Pending', tone: 'neutral' },
  accepted: { label: 'Accepted', tone: 'positive' },
  declined: { label: 'Unable to accept', tone: 'negative' },
}

export const GIFT_STATUS = {
  available: { label: 'Available', tone: 'positive' },
  reserved: { label: 'Reserved', tone: 'neutral' },
  fulfilled: { label: 'Fulfilled', tone: 'muted' },
}

export const GIFT_CATEGORIES = ['Baby Essentials', 'Clothing', 'Toys & Learning', 'Books', 'Keepsakes']
