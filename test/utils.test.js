import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_FILTERS, filterVenues } from "../src/utils/filterVenues.js";
import { normalizeHappyHour, parseOsmHappyHours, todaysHappyHours } from "../src/utils/happyHours.js";
import { DAYS } from "../src/utils/openingHours.js";
import { placeFromNominatim, placeFromPhoton, upgradeSavedPlace } from "../src/utils/places.js";
import { formatRoute } from "../src/utils/routing.js";
import { safeWebUrl } from "../src/utils/safeUrl.js";

test("happy hours: day ranges, lists and several rules", () => {
  assert.deepEqual(parseOsmHappyHours("Mo-We 16:00-19:00; Sa,Su 9:00-17:00"), [
    { days: ["Mon", "Tue", "Wed"], start: "16:00", end: "19:00", note: "" },
    { days: ["Sat", "Sun"], start: "09:00", end: "17:00", note: "" },
  ]);
});

test("happy hours: ranges that wrap the week, no days, two times", () => {
  assert.deepEqual(parseOsmHappyHours("Fr-Mo 16:00-18:00")[0].days, ["Mon", "Fri", "Sat", "Sun"]);
  assert.deepEqual(parseOsmHappyHours("16:00-18:00")[0].days, DAYS);
  assert.deepEqual(parseOsmHappyHours("Mo 15:00-18:00, 21:00-23:00").map((e) => e.start), ["15:00", "21:00"]);
});

test("happy hours: text it cannot read is skipped", () => {
  for (const bad of [null, undefined, "", "daily after work", "PH 16:00-18:00", "Mo-Fr"]) {
    assert.deepEqual(parseOsmHappyHours(bad), []);
  }
});

test("happy hours: today, including Sunday and the old storage format", () => {
  const sunday = { day: 6, minutes: 600 };
  const hh = normalizeHappyHour([{ days: ["Sun"], start: "16:00", end: "18:00" }]);
  assert.equal(todaysHappyHours(hh, sunday).length, 1);
  assert.equal(todaysHappyHours(hh, { day: 0, minutes: 600 }).length, 0);
  assert.equal(todaysHappyHours({ status: "none", entries: [] }, sunday).length, 0);
});

test("places: Photon cities and addresses", () => {
  const at = { coordinates: [-93.2, 44.9] };
  const city = placeFromPhoton({ geometry: at, properties: { osm_type: "R", osm_id: 1, name: "Minneapolis", state: "Minnesota", country: "United States" } });
  assert.equal(city.label, "Minneapolis, Minnesota");
  assert.deepEqual([city.lat, city.lon], [44.9, -93.2]);
  const address = placeFromPhoton({ geometry: at, properties: { osm_type: "N", osm_id: 2, housenumber: "100", street: "Main St", city: "Minneapolis", country: "United States" } });
  assert.equal(address.label, "100 Main St, Minneapolis");
});

test("places: recent searches saved by older versions still work", () => {
  const old = { place_id: 5, display_name: "100, Main Street, Minneapolis", lat: "44.9", lon: "-93.2" };
  assert.equal(upgradeSavedPlace(old).name, "100 Main Street");
  assert.equal(upgradeSavedPlace(old).lat, 44.9);
  const place = placeFromNominatim(old);
  assert.equal(upgradeSavedPlace(place), place);
});

test("routes: driving times from older saved routes become walking times", () => {
  assert.match(formatRoute({ distanceMeters: 1609.34, durationSeconds: 180 }), /20 min walk/);
  assert.match(formatRoute({ distanceMeters: 1609.34, durationSeconds: 1260 }), /21 min walk/);
});

test("filters combine", () => {
  const home = { lat: 45, lon: -93 };
  const venues = [
    { id: "a", name: "Copper & Rye", type: "bar", lat: 45, lon: -93, openingHours: "Mo 10:00-22:00" },
    { id: "b", name: "Copper Cafe", type: "cafe", lat: 45, lon: -93 },
    { id: "c", name: "Copper Far", type: "bar", lat: 45.1, lon: -93 },
  ];
  const ids = (patch) => filterVenues(venues, { ...DEFAULT_FILTERS, ...patch }, { happyHours: { b: { status: "known", entries: [{ days: DAYS }] } }, home, now: { day: 0, minutes: 720 } }).map((v) => v.id);
  assert.deepEqual(ids({}), ["a", "b", "c"]);
  assert.deepEqual(ids({ search: "copper", types: ["bar"], walkingOnly: true }), ["a"]);
  assert.deepEqual(ids({ happyHourOnly: true }), ["b"]);
  assert.deepEqual(ids({ openNow: true }), ["a"]); // unknown hours don't count as open
});

test("links from map data must be web addresses", () => {
  assert.equal(safeWebUrl("javascript:alert(1)"), null);
  assert.equal(safeWebUrl("www.example.com"), "https://www.example.com/");
});
