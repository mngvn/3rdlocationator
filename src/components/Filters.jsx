import { useMemo, useState } from "react";
import { Clock, DoorOpen, Footprints } from "lucide-react";
import { TYPE_KEYS, VENUE_TYPES } from "../data/venueTypes";
import { walkingMinutes } from "../utils/distance.js";
import { DEFAULT_FILTERS, hasActiveFilters } from "../utils/filterVenues.js";
import { VenueIcon } from "./VenueIcon";

const PILLS_SHOWN = 6;

// Only offers the types that exist in `venues`, most common first.
export default function Filters({ venues, filters, onChange, hasHome }) {
  const [showAll, setShowAll] = useState(false);
  const set = (patch) => onChange({ ...filters, ...patch });

  const { counts, types } = useMemo(() => {
    const counts = {};
    for (const v of venues) counts[v.type] = (counts[v.type] || 0) + 1;
    const types = TYPE_KEYS
      .filter((t) => counts[t] || filters.types.includes(t))
      .sort((a, b) => (counts[b] || 0) - (counts[a] || 0));
    return { counts, types };
  }, [venues, filters.types]);

  const shown = showAll ? types : types.filter((t, i) => i < PILLS_SHOWN || filters.types.includes(t));
  const hiddenCount = types.length - shown.length;

  function toggleType(type) {
    set({ types: filters.types.includes(type) ? filters.types.filter((t) => t !== type) : [...filters.types, type] });
  }

  return (
    <div className="filters">
      <input
        type="search"
        aria-label="Filter by name"
        placeholder="Filter by name"
        value={filters.search}
        onChange={(e) => set({ search: e.target.value })}
      />

      <div className="pills">
        {shown.map((t) => {
          const active = filters.types.includes(t);
          return (
            <button key={t} type="button" className={`pill ${active ? "active" : ""}`} aria-pressed={active} onClick={() => toggleType(t)}>
              <VenueIcon type={t} size={14} /> {VENUE_TYPES[t].plural} <small>{counts[t] || 0}</small>
            </button>
          );
        })}
        {(hiddenCount > 0 || showAll) && types.length > PILLS_SHOWN && (
          <button type="button" className="btn-quiet" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Fewer" : `${hiddenCount} more`}
          </button>
        )}
      </div>

      <div className="pills">
        <button
          type="button"
          className={`pill ${filters.openNow ? "active" : ""}`}
          aria-pressed={filters.openNow}
          onClick={() => set({ openNow: !filters.openNow })}
        ><DoorOpen size={14} /> Open now</button>
        <button
          type="button"
          className={`pill ${filters.happyHourOnly ? "active" : ""}`}
          aria-pressed={filters.happyHourOnly}
          onClick={() => set({ happyHourOnly: !filters.happyHourOnly })}
        ><Clock size={14} /> Happy hour today</button>
        {hasHome && (
          <button
            type="button"
            className={`pill ${filters.walkingOnly ? "active" : ""}`}
            aria-pressed={filters.walkingOnly}
            onClick={() => set({ walkingOnly: !filters.walkingOnly })}
          ><Footprints size={14} /> Walkable</button>
        )}
        {hasActiveFilters(filters) && (
          <button type="button" className="btn-quiet" onClick={() => onChange({ ...DEFAULT_FILTERS, maxMiles: filters.maxMiles })}>Clear</button>
        )}
      </div>

      {hasHome && filters.walkingOnly && (
        <label className="filter-range">
          <span>Within {filters.maxMiles.toFixed(2)} mi, about {walkingMinutes(filters.maxMiles)} min</span>
          <input
            type="range" min="0.05" max="1" step="0.05"
            value={filters.maxMiles}
            onChange={(e) => set({ maxMiles: parseFloat(e.target.value) })}
          />
        </label>
      )}
    </div>
  );
}
