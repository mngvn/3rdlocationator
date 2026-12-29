// Place search. A place is { id, name, region, label, lat, lon }.
//
// Suggestions while typing come from Photon, which is built for that.
// Nominatim's usage policy forbids autocomplete, so it is only asked once,
// when the user submits something that is not one of the suggestions.
// https://operations.osmfoundation.org/policies/nominatim/

import { REGION } from "../data/region.js";
import { inBbox } from "./bbox.js";

const { south, west, north, east } = REGION.bbox;
const join = (...parts) => parts.filter(Boolean).join(", ");

export function placeFromPhoton({ geometry, properties: p }) {
  const [lon, lat] = geometry.coordinates;
  const street = [p.housenumber, p.street].filter(Boolean).join(" ");
  const name = p.name || street || p.city || p.country;
  const city = p.city !== name ? p.city : null;
  const region = join(p.name && street !== name ? street : null, city, p.state !== name ? p.state : null);
  return { id: `${p.osm_type}${p.osm_id}`, name, region, label: join(name, region), lat, lon };
}

export function placeFromNominatim(r) {
  const [name, ...rest] = r.display_name.split(",").map((s) => s.trim());
  // "100, Main Street, ..." reads better as "100 Main Street"
  const isNumber = /^\d+[a-z]?$/i.test(name) && rest.length > 0;
  return {
    id: `N${r.place_id}`,
    name: isNumber ? `${name} ${rest.shift()}` : name,
    region: rest.join(", "),
    label: r.display_name,
    lat: parseFloat(r.lat),
    lon: parseFloat(r.lon),
  };
}

// Recent searches saved by earlier versions are raw Nominatim results.
export function upgradeSavedPlace(saved) {
  return saved?.display_name ? placeFromNominatim(saved) : saved;
}

export async function suggestPlaces(query, signal) {
  const params = new URLSearchParams({ q: query, limit: "6", lang: "en", bbox: [west, south, east, north].join() });
  const res = await fetch(`https://photon.komoot.io/api/?${params}`, { signal });
  if (!res.ok) throw new Error("Suggestions failed");
  const data = await res.json();
  const byLabel = new Map();
  for (const place of data.features.map(placeFromPhoton)) {
    if (place.name && inBbox(REGION.bbox, place) && !byLabel.has(place.label)) byLabel.set(place.label, place);
  }
  return [...byLabel.values()];
}

// Resolves to null when nothing matches; rejects when the service fails.
export async function findPlace(query) {
  const params = new URLSearchParams({
    format: "json",
    limit: "1",
    "accept-language": "en",
    viewbox: [west, north, east, south].join(),
    bounded: "1",
    q: query,
  });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
  if (!res.ok) throw new Error("Place search failed");
  const [first] = await res.json();
  return first ? placeFromNominatim(first) : null;
}
