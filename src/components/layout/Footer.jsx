import { Link } from 'react-router'
import { Ornament } from '../ui/Ornament'
import { formatEventDate, parseDateOnly } from '../../helpers/format'

export function Footer({ event }) {
  return (
    <footer className="border-t border-beige/60 bg-paper/60 px-5 py-14 text-center sm:px-8">
      <Ornament className="mx-auto" />
      {event && (
        <p className="mt-6 font-serif text-2xl text-navy">
          {event.baby_name} · {formatEventDate(event.baptism_date, { weekday: false })}
        </p>
      )}
      <nav aria-label="Footer" className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted">
        <Link to="/invite" className="link-underline py-2">Guest RSVP</Link>
        <Link to="/godparent" className="link-underline py-2">Godparents</Link>
        <Link to="/photobooth" className="link-underline py-2">Photobooth</Link>
        <Link to="/photobooth/gallery" className="link-underline py-2">Gallery</Link>
        <Link to="/gifts" className="link-underline py-2">Gifts</Link>
      </nav>
      <p className="mt-8 text-xs text-muted">Made with love for our son{event ? ` · ${parseDateOnly(event.baptism_date)?.getFullYear()}` : ''}</p>
    </footer>
  )
}
