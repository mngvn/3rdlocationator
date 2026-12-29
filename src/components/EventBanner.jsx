import { useEffect, useState } from "react";
import { CalendarDays, X } from "lucide-react";
import { safeWebUrl } from "../utils/safeUrl.js";

const ROTATE_MS = 5500;

// Wikidata only knows the day, so the time part ("T00:00:00Z") is ignored.
function formatDay(iso) {
  const [y, m, d] = iso.split("T")[0].split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

export default function EventBanner({ events, onClose }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || events.length < 2) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % events.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [paused, events.length]);

  const event = events[idx % events.length];
  const url = safeWebUrl(event.url);

  return (
    <section
      className="event-banner"
      aria-label="Upcoming events nearby"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <CalendarDays size={16} aria-hidden="true" />
      <span className="event-banner-text">
        <strong>{event.name}</strong>
        {[event.venue, formatDay(event.date)].filter(Boolean).map((part) => <span key={part}> · {part}</span>)}
      </span>
      {url && <a href={url} target="_blank" rel="noopener noreferrer">Details</a>}
      {events.length > 1 && <span className="event-banner-count">{(idx % events.length) + 1}/{events.length}</span>}
      <button type="button" className="icon-btn" onClick={onClose} aria-label="Hide events"><X size={16} /></button>
    </section>
  );
}
