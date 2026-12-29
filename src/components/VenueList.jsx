import { memo, useEffect, useRef, useState } from "react";
import { Clock, Heart, Star } from "lucide-react";
import { VENUE_TYPES } from "../data/venueTypes";
import { formatWalk, milesBetween } from "../utils/distance.js";
import { formatHappyHour, normalizeHappyHour, todaysHappyHours } from "../utils/happyHours.js";
import OpenStatus from "./OpenStatus";
import { VenueIcon } from "./VenueIcon";

const PAGE_SIZE = 50; // dense downtowns return well over a thousand venues

const VenueRow = memo(function VenueRow({ venue, selected, isFavorite, happyHour, rating, notes, home, now, onSelect, onToggleFavorite }) {
  const ref = useRef(null);
  useEffect(() => {
    if (selected) ref.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selected]);

  const [today] = todaysHappyHours(normalizeHappyHour(happyHour), now);
  const details = [venue.address || VENUE_TYPES[venue.type]?.label, home && formatWalk(milesBetween(home, venue))];

  return (
    <li ref={ref} className={`venue-row ${selected ? "selected" : ""}`}>
      <button type="button" className="venue-row-main" onClick={() => onSelect(venue)} aria-current={selected || undefined}>
        <span className="type-dot" style={{ background: VENUE_TYPES[venue.type]?.color }}><VenueIcon type={venue.type} size={16} /></span>
        <span className="venue-row-text">
          <strong>{venue.name}</strong>
          <span>{details.filter(Boolean).join(" · ")}</span>
          <OpenStatus hours={venue.openingHours} now={now} />
          {today && <span className="hh-today"><Clock size={12} /> Happy hour {formatHappyHour(today)}</span>}
          {isFavorite && rating > 0 && (
            <span className="row-rating" aria-label={`Rated ${rating} out of 5`}>
              {Array.from({ length: rating }, (_, i) => <Star key={i} size={12} fill="currentColor" />)}
            </span>
          )}
          {isFavorite && notes && <span className="row-notes">{notes}</span>}
        </span>
      </button>
      <FavoriteButton venue={venue} isFavorite={isFavorite} onToggle={onToggleFavorite} />
    </li>
  );
});

export function FavoriteButton({ venue, isFavorite, onToggle }) {
  return (
    <button
      type="button"
      className={`icon-btn fav-btn ${isFavorite ? "active" : ""}`}
      onClick={() => onToggle(venue)}
      aria-pressed={isFavorite}
      aria-label={`Favorite ${venue.name}`}
    ><Heart size={18} fill={isFavorite ? "currentColor" : "none"} /></button>
  );
}

export default function VenueList({ venues, selectedId, favoriteIds, happyHours, ratings, notes, home, now, onSelect, onToggleFavorite }) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  // A venue picked on the map must be in the list to be highlighted.
  const selectedIndex = selectedId ? venues.findIndex((v) => v.id === selectedId) : -1;
  const shown = venues.slice(0, Math.max(limit, selectedIndex + 1));

  return (
    <>
      <ul className="venue-list">
        {shown.map((v) => (
          <VenueRow
            key={v.id}
            venue={v}
            selected={v.id === selectedId}
            isFavorite={favoriteIds.has(v.id)}
            happyHour={happyHours[v.id]}
            rating={ratings[v.id] || 0}
            notes={notes[v.id]}
            home={home}
            now={now}
            onSelect={onSelect}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </ul>
      {venues.length > shown.length && (
        <button type="button" onClick={() => setLimit(shown.length + PAGE_SIZE)}>
          Show more ({venues.length - shown.length} left)
        </button>
      )}
    </>
  );
}
