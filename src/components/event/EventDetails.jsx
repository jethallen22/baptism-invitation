import { formatEventDate, formatTime, mapsUrl } from '../../helpers/format'

function Place({ label, name, address, time, mapUrl }) {
  const href = mapsUrl(address, mapUrl)
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <p className="mt-2 font-serif text-2xl text-navy">{name}</p>
      {time && <p className="text-sm font-semibold text-charcoal">{formatTime(time)}</p>}
      {address && <p className="mt-1 text-muted">{address}</p>}
      {href && (
        <a href={href} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-dusty-deep underline underline-offset-4">
          Get directions
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  )
}

export function Schedule({ items = [] }) {
  if (!items.length) return null
  return (
    <ol className="relative ml-2 border-l border-beige">
      {items.map((item) => (
        <li key={`${item.time}-${item.title}`} className="relative pb-6 pl-6 last:pb-0">
          <span className="absolute -left-[5px] top-2 size-2.5 rounded-full border border-gold bg-ivory" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">{formatTime(item.time)}</p>
          <p className="font-serif text-xl text-navy">{item.title}</p>
          {item.description && <p className="text-sm text-muted">{item.description}</p>}
        </li>
      ))}
    </ol>
  )
}

// Structured event information for internal pages.
export function EventDetails({ event, showSchedule = true }) {
  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Date</p>
        <p className="mt-2 font-serif text-3xl text-navy">{formatEventDate(event.baptism_date)}</p>
      </div>
      <div className="grid gap-8 sm:grid-cols-2">
        <Place
          label="Ceremony"
          name={event.church_name}
          address={event.church_address}
          time={event.baptism_time}
          mapUrl={event.church_map_url}
        />
        {event.reception_venue && (
          <Place
            label="Reception"
            name={event.reception_venue}
            address={event.reception_address}
            time={event.reception_time}
            mapUrl={event.reception_map_url}
          />
        )}
      </div>
      {event.dress_code && (
        <div>
          <p className="eyebrow">Dress code</p>
          <p className="mt-2 text-charcoal">{event.dress_code}</p>
        </div>
      )}
      {showSchedule && event.schedule?.length > 0 && (
        <div>
          <p className="eyebrow mb-4">The day</p>
          <Schedule items={event.schedule} />
        </div>
      )}
    </div>
  )
}
