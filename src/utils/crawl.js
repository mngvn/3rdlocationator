import { milesBetween } from "./distance.js";

export const MAX_STOPS = 8;

// The order with the shortest straight-line path through every stop. Trying
// them all is fine for MAX_STOPS, and paths already too long are cut short.
export function shortestOrder(stops) {
  const miles = stops.map((a) => stops.map((b) => milesBetween(a, b)));
  let best = { length: Infinity, path: [] };

  function extend(path, length) {
    if (length >= best.length) return;
    if (path.length === stops.length) {
      best = { length, path };
      return;
    }
    for (let i = 0; i < stops.length; i++) {
      if (!path.includes(i)) extend([...path, i], length + (path.length ? miles[path.at(-1)][i] : 0));
    }
  }
  extend([], 0);
  return best.path.map((i) => stops[i]);
}
