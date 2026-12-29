const EARTH_RADIUS_MILES = 3958.8;
const toRad = (deg) => (deg * Math.PI) / 180;

export function milesBetween(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return EARTH_RADIUS_MILES * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function walkingMinutes(miles) {
  return Math.round(miles * 20); // ~3 mph walking pace
}

export function formatWalk(miles) {
  const distance = miles < 0.1 ? "<0.1" : miles.toFixed(1);
  return `${distance} mi · ${Math.max(1, walkingMinutes(miles))} min walk`;
}

// Venues within `maxMiles` (default ~160 m) of any point on a GeoJSON line.
export function venuesNearLine(coordinates, venues, maxMiles = 0.1) {
  return venues.filter((v) =>
    coordinates.some(([lon, lat]) => milesBetween(v, { lat, lon }) < maxMiles)
  );
}
