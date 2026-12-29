const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.openstreetmap.ru/api/interpreter",
];

// Give up on a server that hangs and move on to the next one.
const ENDPOINT_TIMEOUT_MS = 30_000;

// The kinds of place we pull from OpenStreetMap.
const VENUE_FILTERS = [
  "[amenity=bar]",
  "[amenity=pub]",
  "[amenity=restaurant]",
  "[amenity=fast_food]",
  "[amenity=cafe]",
  "[amenity=ice_cream]",
  "[amenity=biergarten]",
  "[amenity=food_court]",
  "[amenity=nightclub]",
  "[amenity=stripclub]",
  "[amenity=music_venue]",
  "[amenity=cinema]",
  "[amenity=theatre]",
  "[amenity=arts_centre]",
  "[amenity=events_venue]",
  "[amenity=casino]",
  "[shop=alcohol]",
  "[shop=wine]",
];

// `nwr` = node + way + relation, so we don't miss venues mapped as building
// polygons (e.g. the Gay 90's in Minneapolis is a way, not a node).
// `out center` returns a representative lat/lon for ways/relations.
function buildQuery({ south, west, north, east }) {
  const clauses = VENUE_FILTERS
    .map((f) => `  nwr${f}(${south},${west},${north},${east});`)
    .join("\n");
  return `[out:json][timeout:25];\n(\n${clauses}\n);\nout tags center;`;
}

const SHOP_TYPE_MAP = {
  alcohol: "liquor_store",
  wine: "wine_shop",
};

function parseVenue(el) {
  const t = el.tags || {};
  const type = t.amenity || (t.shop && SHOP_TYPE_MAP[t.shop]) || null;
  // Nodes have lat/lon directly; ways/relations have a `center` from `out center`.
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null) return null;
  // Keep node IDs as plain numbers (backwards-compat with existing favorites);
  // prefix way/relation IDs so the namespaces don't collide.
  const id = el.type === "node" ? String(el.id) : `${el.type}/${el.id}`;
  return {
    id,
    name: t.name,
    type,
    lat,
    lon,
    address: [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ") || null,
    phone: t.phone || t["contact:phone"] || null,
    website: t.website || t["contact:website"] || null,
    cuisine: t.cuisine || null,
    openingHours: t.opening_hours || null,
    osmHappyHours: t.happy_hours || t["opening_hours:happy_hours"] || null,
  };
}

async function queryEndpoint(url, query, signal) {
  const res = await fetch(url, {
    method: "POST",
    body: new URLSearchParams({ data: query }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(ENDPOINT_TIMEOUT_MS)]),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function searchVenuesBbox(bbox, signal) {
  const query = buildQuery(bbox);
  let lastError;
  for (const url of OVERPASS_ENDPOINTS) {
    try {
      const data = await queryEndpoint(url, query, signal);
      return data.elements.filter((el) => el.tags?.name).map(parseVenue).filter(Boolean);
    } catch (e) {
      if (signal.aborted) throw e;
      lastError = e;
    }
  }
  throw lastError;
}
