// Share links. There is no server: the link holds the data itself, compressed,
// after a "#", which browsers never send anywhere.
//
// Never put ratings, notes or the user's own location label in here.
// Anyone can write a link, so everything read from one is checked.

const PREFIX = "#share=";
const MAX_LINK = 30_000;
const MAX_JSON = 500_000; // a tiny link can unpack to something enormous
export const MAX_SHARED_VENUES = 100;

const round = (n) => Math.round(n * 1e5) / 1e5; // about 1 meter

// ── Google's polyline format: a route in a few characters per point ──

function encodeLine(coordinates) {
  let out = "";
  let previous = [0, 0];
  for (const point of coordinates) {
    const current = point.slice(0, 2).map((n) => Math.round(n * 1e5));
    current.forEach((n, i) => {
      const delta = n - previous[i];
      let v = delta < 0 ? ~(delta << 1) : delta << 1;
      while (v >= 0x20) {
        out += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
        v >>= 5;
      }
      out += String.fromCharCode(v + 63);
    });
    previous = current;
  }
  return out;
}

function decodeLine(text) {
  const numbers = [];
  let value = 0;
  let shift = 0;
  for (const char of text) {
    const bits = char.charCodeAt(0) - 63;
    value |= (bits & 0x1f) << shift;
    shift += 5;
    if (bits < 0x20) {
      numbers.push(value & 1 ? ~(value >> 1) : value >> 1);
      value = 0;
      shift = 0;
    }
  }
  const coordinates = [];
  let [lon, lat] = [0, 0];
  for (let i = 0; i + 1 < numbers.length; i += 2) {
    lon += numbers[i];
    lat += numbers[i + 1];
    coordinates.push([lon / 1e5, lat / 1e5]);
  }
  return coordinates;
}

// ── Packing ──

const packVenue = (v) => [v.id, v.name, v.type, round(v.lat), round(v.lon), v.address || "", v.openingHours || ""];

function pack({ kind, venue, venues, route }) {
  if (kind === "venue") return { k: "v", v: [packVenue(venue)] };
  if (kind === "list") return { k: "l", v: venues.slice(0, MAX_SHARED_VENUES).map(packVenue) };
  return {
    k: "r",
    v: (route.stops || []).map(packVenue),
    p: encodeLine(route.geometry.coordinates),
    m: Math.round(route.distanceMeters),
    s: Math.round(route.durationSeconds),
  };
}

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const isPoint = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
const isCount = (n) => Number.isFinite(n) && n >= 0 && n < 1e7;

function unpackVenue(row) {
  if (!Array.isArray(row)) return null;
  const [id, name, type, lat, lon, address, openingHours] = row;
  if (!/^(\d{1,20}|(way|relation)\/\d{1,20}|(custom|arena)_\w{1,40})$/.test(id)) return null;
  if (!text(name, 120) || !isPoint(lat, lon)) return null;
  return {
    id,
    name: text(name, 120),
    type: /^[a-z_]{1,30}$/.test(type) ? type : "",
    lat,
    lon,
    address: text(address, 200) || null,
    openingHours: text(openingHours, 300) || null,
    custom: id.startsWith("custom_"),
  };
}

function unpack(data) {
  if (!data || !Array.isArray(data.v) || data.v.length > MAX_SHARED_VENUES) return null;
  const venues = data.v.map(unpackVenue).filter(Boolean);
  if (data.k === "v" && venues.length) return { kind: "venue", venue: venues[0] };
  if (data.k === "l" && venues.length) return { kind: "list", venues };
  if (data.k === "r" && typeof data.p === "string" && isCount(data.m) && isCount(data.s)) {
    const coordinates = decodeLine(data.p);
    if (coordinates.length < 2 || !coordinates.every(([lon, lat]) => isPoint(lat, lon))) return null;
    const end = ([lon, lat]) => ({ lat, lon });
    return {
      kind: "route",
      route: {
        origin: venues[0] || end(coordinates[0]),
        destination: venues.at(-1) || end(coordinates.at(-1)),
        ...(venues.length > 1 && { stops: venues }),
        geometry: { type: "LineString", coordinates },
        distanceMeters: data.m,
        durationSeconds: data.s,
      },
    };
  }
  return null;
}

// ── Links ──

async function transform(bytes, stream, limit = Infinity) {
  const chunks = [];
  let size = 0;
  for (const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader(); ;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      reader.cancel().catch(() => {});
      throw new Error("Too large");
    }
    chunks.push(value);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

export async function shareHash(shared) {
  const json = new TextEncoder().encode(JSON.stringify(pack(shared)));
  const packed = await transform(json, new CompressionStream("deflate-raw"));
  let binary = "";
  for (const byte of packed) binary += String.fromCharCode(byte);
  return PREFIX + btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const isShareHash = (hash) => hash.startsWith(PREFIX);

// → { kind: "venue", venue } | { kind: "list", venues } | { kind: "route", route },
// or null when the link is damaged.
export async function readShareHash(hash) {
  if (!isShareHash(hash) || hash.length > MAX_LINK) return null;
  try {
    const binary = atob(hash.slice(PREFIX.length).replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = await transform(bytes, new DecompressionStream("deflate-raw"), MAX_JSON);
    return unpack(JSON.parse(new TextDecoder().decode(json)));
  } catch {
    return null;
  }
}
