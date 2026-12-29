import { Clock, ExternalLink, Footprints, Globe, MapPin, Phone, Route, Share2, Star, Trash2, Utensils, X } from "lucide-react";
import { VENUE_TYPES } from "../data/venueTypes";
import { formatWalk, milesBetween } from "../utils/distance.js";
import { formatHappyHour, todaysHappyHours } from "../utils/happyHours.js";
import { openStatus, weekHours } from "../utils/openingHours.js";
import { safeWebUrl } from "../utils/safeUrl.js";
import OpenStatus from "./OpenStatus";
import { VenueIcon } from "./VenueIcon";
import { FavoriteButton } from "./VenueList";

function reviewsUrl(venue) {
  const q = [venue.name, venue.address].filter(Boolean).join(" ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

// OSM writes lists as "burger;ice_cream"
const readable = (tag) => tag.split(";").map((s) => s.trim().replace(/_/g, " ")).join(", ");

function happyHourText(happyHour, now) {
  switch (happyHour?.status) {
    case "known": {
      const today = todaysHappyHours(happyHour, now);
      return today.length ? `Happy hour today ${today.map(formatHappyHour).join(", ")}` : "No happy hour today";
    }
    case "none": return "No happy hour";
    case "unknown": return "Happy hour not found";
    default: return "Happy hour unknown";
  }
}

function Hours({ text, now }) {
  if (!openStatus(text, now)) return <>Hours: {text}</>;
  return (
    <details className="hours">
      <summary><OpenStatus hours={text} now={now} /></summary>
      <dl>
        {weekHours(text).map(({ day, text: hours }, i) => (
          <div key={day} className={i === now.day ? "today" : ""}><dt>{day}</dt><dd>{hours}</dd></div>
        ))}
      </dl>
    </details>
  );
}

export default function VenueDetail({ ref, venue, isFavorite, inCrawl, happyHour, rating, notes, home, now, onShare, onToggleCrawl, onToggleFavorite, onEditHappyHour, onEditNotes, onSetRating, onDelete, onClose }) {
  const website = safeWebUrl(venue.website);
  const hasHappyHour = todaysHappyHours(happyHour, now).length > 0;

  return (
    <section className="venue-detail" ref={ref} aria-label={venue.name}>
      <header>
        <span className="type-label" style={{ "--type-color": VENUE_TYPES[venue.type]?.color }}>
          <VenueIcon type={venue.type} size={14} /> {VENUE_TYPES[venue.type]?.label || "Venue"}
        </span>
        <FavoriteButton venue={venue} isFavorite={isFavorite} onToggle={onToggleFavorite} />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
      </header>
      <h2>{venue.name}</h2>

      <ul className="facts">
        {venue.address && <li><MapPin size={15} /> {venue.address}</li>}
        {home && <li><Footprints size={15} /> {formatWalk(milesBetween(home, venue))}</li>}
        {venue.cuisine && <li><Utensils size={15} /> <span className="capitalize">{readable(venue.cuisine)}</span></li>}
        {venue.openingHours && <li><Clock size={15} /> <Hours text={venue.openingHours} now={now} /></li>}
        {venue.phone && <li><Phone size={15} /> <a href={`tel:${venue.phone.split(";")[0].replace(/[^\d+]/g, "")}`}>{venue.phone.split(";")[0]}</a></li>}
      </ul>

      <div className={`hh-line ${hasHappyHour ? "active" : ""}`}>
        <span>{happyHourText(happyHour, now)}</span>
        <button type="button" className="btn-quiet" onClick={() => onEditHappyHour(venue)}>{happyHour ? "Edit" : "Add"}</button>
      </div>

      {isFavorite && (
        <div className="my-take">
          <div className="stars" role="group" aria-label="Your rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={n <= rating ? "filled" : ""}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                aria-pressed={n === rating}
                onClick={() => onSetRating(venue.id, n === rating ? 0 : n)}
              ><Star size={20} fill={n <= rating ? "currentColor" : "none"} /></button>
            ))}
          </div>
          <button type="button" className="notes" onClick={() => onEditNotes(venue)}>{notes || "Add notes"}</button>
        </div>
      )}

      <div className="link-row">
        <button type="button" className={inCrawl ? "" : "btn-primary"} onClick={() => onToggleCrawl(venue)}>
          <Route size={14} /> {inCrawl ? "Remove from crawl" : "Add to crawl"}
        </button>
        <button type="button" onClick={() => onShare(venue)}><Share2 size={14} /> Share</button>
        <a className="btn" href={reviewsUrl(venue)} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Reviews</a>
        {website && <a className="btn" href={website} target="_blank" rel="noopener noreferrer"><Globe size={14} /> Website</a>}
        {onDelete && <button type="button" className="btn-danger" onClick={() => onDelete(venue.id)}><Trash2 size={14} /> Delete</button>}
      </div>
    </section>
  );
}
