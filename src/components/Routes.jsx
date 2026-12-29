import { Trash2, X } from "lucide-react";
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

export function ActiveRoute({ route, loading, error, venues, onSelectVenue, onSave, onClear }) {
  return (
    <section className="active-route" aria-label="Walking route">
      <header>
        <strong>{route ? formatRoute(route) : "Walking route"}</strong>
        <button type="button" className="icon-btn" onClick={onClear} aria-label="Clear route"><X size={16} /></button>
      </header>
      {loading && <p role="status">Finding a route…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {route && (
        <>
          <p>From {formatPoint(route.origin)}<br />To {formatPoint(route.destination)}</p>
          <VenuesAlong venues={venues} onSelect={onSelectVenue} />
          <button type="button" className="btn-primary" onClick={onSave}>Save route</button>
        </>
      )}
    </section>
  );
}

export function SavedRoutes({ routes, venuesByRoute, highlightedId, onHighlight, onShow, onSelectVenue, onDelete }) {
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
                <span>To {formatPoint(r.destination)}</span>
                <span>Saved {new Date(r.savedAt).toLocaleDateString()}</span>
              </span>
            </button>
            <button type="button" className="icon-btn" onClick={() => onDelete(r.id)} aria-label="Delete route"><Trash2 size={16} /></button>
          </div>
          <VenuesAlong venues={venuesByRoute.get(r.id) || []} onSelect={onSelectVenue} />
        </li>
      ))}
    </ul>
  );
}
