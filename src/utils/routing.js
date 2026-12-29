import { walkingMinutes } from "./distance.js";

// FOSSGIS runs a real pedestrian profile. The better-known OSRM demo server
// (router.project-osrm.org) only does car routing, whatever profile the
// address asks for. Free and keyless; fair use is about one request a second.
const FOOT_ROUTER = "https://routing.openstreetmap.de/routed-foot/route/v1/foot";
const MILES_PER_METER = 0.000621371;

// Resolves to null when no route exists; rejects when the service fails.
export async function fetchWalkingRoute(start, destination) {
  const res = await fetch(
    `${FOOT_ROUTER}/${start.lon},${start.lat};${destination.lon},${destination.lat}` +
    `?overview=full&geometries=geojson`
  );
  const data = await res.json(); // "NoRoute" arrives as a 400 with a JSON body
  if (data.code === "NoRoute" || data.code === "NoSegment") return null;
  if (data.code !== "Ok" || !data.routes?.length) throw new Error("Routing failed");
  const [route] = data.routes;
  return {
    geometry: route.geometry, // GeoJSON LineString
    distanceMeters: route.distance,
    durationSeconds: route.duration,
  };
}

export function formatRoute({ distanceMeters, durationSeconds }) {
  const miles = distanceMeters * MILES_PER_METER;
  // Routes saved before the switch to a pedestrian router hold driving times.
  // Nobody walks at 5+ mph, so estimate those from the distance instead.
  const isDrivingTime = durationSeconds < miles * 12 * 60;
  const minutes = isDrivingTime ? walkingMinutes(miles) : Math.round(durationSeconds / 60);
  return `${miles.toFixed(2)} mi · ${Math.max(1, minutes)} min walk`;
}

export function formatPoint({ label, lat, lon }) {
  return label || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
}
