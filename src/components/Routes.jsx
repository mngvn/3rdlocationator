import { Share2, Trash2, X } from "lucide-react";
import { formatPoint, formatRoute } from "../utils/routing.js";
import { VenueIcon } from "./VenueIcon";

function VenuesAlong({ venues, onSelect }) {
  if (!venues.length) return null;
  return (
    <details className="along">
      <summary>{venues.length} venue{venues.length !== 1 ? "s" : ""} along the way</summary>
      <ul>
        {venues.map((v) => (
          <li key={v.id}><button type="button" onClick={() => onSelect(v)}><VenueIcon type={v.type} size={14} /> {v.name}</button></li>
        ))}
      </ul>
    </details>
  );
}

const stopNames = (route) => route.stops.map((s) => s.name).join(", ");

// A walk from A to B, or a crawl when it has stops.
export function ActiveRoute({ route, loading, error, venues, onSelectVenue, onSave, onShare, onClear }) {
  return (
    <section className="route-card active" aria-label="Walking route">
      <header>
        <strong>{route ? `${route.stops ? `${route.stops.length} stops · ` : ""}${formatRoute(route)}` : "Walking route"}</strong>
        <button type="button" className="icon-btn" onClick={onClear} aria-label="Clear route"><X size={16} /></button>
      </header>
      {loading && <p role="status">Finding a route…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {route && (
        <>
          {route.stops ? (
            <ol className="stops">
              {route.stops.map((v) => <li key={v.id}><button type="button" className="stop-name" onClick={() => onSelectVenue(v)}><strong>{v.name}</strong></button></li>)}
            </ol>
          ) : <p>From {formatPoint(route.origin)}<br />To {formatPoint(route.destination)}</p>}
          <VenuesAlong venues={venues} onSelect={onSelectVenue} />
          <div className="link-row">
            <button type="button" className="btn-primary" onClick={() => onShare(route)}><Share2 size={14} /> Share</button>
            <button type="button" onClick={onSave}>Save route</button>
          </div>
          {!route.stops && <p>A shared link shows where the walk starts.</p>}
        </>
      )}
    </section>
  );
}

export function SavedRoutes({ routes, venuesByRoute, highlightedId, onHighlight, onShow, onSelectVenue, onShare, onDelete }) {
  return (
    <ul className="venue-list">
      {routes.map((r) => (
        <li
          key={r.id}
          className="route-row"
          style={{ "--route-color": r.color }}
          data-highlighted={highlightedId === r.id || undefined}
          onMouseEnter={() => onHighlight(r.id)}
          onMouseLeave={() => onHighlight(null)}
          onFocus={() => onHighlight(r.id)}
          onBlur={() => onHighlight(null)}
        >
          <div className="route-row-top">
            <button type="button" className="venue-row-main" onClick={() => onShow(r)}>
              <span className="venue-row-text">
                <strong>{formatRoute(r)}</strong>
                <span>{r.stops ? stopNames(r) : `To ${formatPoint(r.destination)}`}</span>
                <span>Saved {new Date(r.savedAt).toLocaleDateString()}</span>
              </span>
            </button>
            <button type="button" className="icon-btn" onClick={() => onShare(r)} aria-label="Share route"><Share2 size={16} /></button>
            <button type="button" className="icon-btn" onClick={() => onDelete(r.id)} aria-label="Delete route"><Trash2 size={16} /></button>
          </div>
          <VenuesAlong venues={venuesByRoute.get(r.id) || []} onSelect={onSelectVenue} />
        </li>
      ))}
    </ul>
  );
}
