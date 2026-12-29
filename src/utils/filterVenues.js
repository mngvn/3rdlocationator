import { milesBetween } from "./distance.js";
import { normalizeHappyHour, todaysHappyHours } from "./happyHours.js";

export const DEFAULT_FILTERS = { search: "", types: [], happyHourOnly: false, walkingOnly: false, maxMiles: 0.4 };

export function hasActiveFilters(f) {
  return Boolean(f.search.trim() || f.types.length || f.happyHourOnly || f.walkingOnly);
}

export function filterVenues(venues, filters, { happyHours, home }) {
  const search = filters.search.trim().toLowerCase();
  return venues.filter((v) => {
    if (search && !v.name.toLowerCase().includes(search)) return false;
    if (filters.types.length && !filters.types.includes(v.type)) return false;
    if (filters.happyHourOnly && !todaysHappyHours(normalizeHappyHour(happyHours[v.id])).length) return false;
    if (filters.walkingOnly && home && milesBetween(home, v) > filters.maxMiles) return false;
    return true;
  });
}
