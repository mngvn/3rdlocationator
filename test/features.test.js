import assert from "node:assert/strict";
import { test } from "node:test";
import { regionNow } from "../src/utils/clock.js";
import { shortestOrder } from "../src/utils/crawl.js";
import { openStatus, weekHours } from "../src/utils/openingHours.js";
import { isShareHash, readShareHash, shareHash } from "../src/utils/share.js";

const at = (day, time) => {
  const [h, m] = time.split(":").map(Number);
  return { day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(day), minutes: h * 60 + m };
};
const status = (hours, day, time) => openStatus(hours, at(day, time))?.text;

test("open now: ordinary days and edges", () => {
  const hours = "Mo-Fr 11:00-22:00; Sa 10:00-14:30,17:00-23:00";
  assert.equal(status(hours, "Mon", "11:00"), "Open until 10 PM");
  assert.equal(status(hours, "Mon", "22:00"), "Closed, opens tomorrow 11 AM");
  assert.equal(status(hours, "Sat", "14:00"), "Open until 2:30 PM");
  assert.equal(status(hours, "Sat", "15:00"), "Closed, opens 5 PM");
  assert.equal(status(hours, "Sat", "23:30"), "Closed, opens Mon 11 AM");
});

test("open now: past midnight, including Sunday into Monday", () => {
  assert.equal(status("Mo-Su 16:00-02:00", "Mon", "01:30"), "Open until 2 AM");
  assert.equal(status("Su 16:00-02:00", "Mon", "01:30"), "Open until 2 AM");
  assert.equal(status("Fr,Sa 16:00-26:00", "Sun", "01:59"), "Open until 2 AM");
  assert.equal(status("Su 16:00-02:00", "Sun", "01:30"), "Closed, opens 4 PM");
});

test("open now: always open, and nights that join up", () => {
  assert.equal(status("24/7", "Sun", "23:59"), "Open 24 hours");
  assert.equal(status("Mo-Su 00:00-24:00", "Wed", "12:00"), "Open 24 hours");
  assert.equal(status("Mo 18:00-24:00; Tu 00:00-03:00", "Mon", "23:00"), "Open until 3 AM");
});

test("open now: later rules win, commas add, holidays are ignored", () => {
  assert.equal(status("Mo-Su 10:00-20:00; Tu off", "Tue", "12:00"), "Closed, opens tomorrow 10 AM");
  assert.equal(status("Mo-Fr 10:00-20:00, Sa 12:00-16:00", "Sat", "13:00"), "Open until 4 PM");
  assert.equal(status("Mo-Su 10:00-20:00, Tu off", "Tue", "12:00"), "Closed, opens tomorrow 10 AM");
  assert.equal(status("Mo-Su,PH 10:00-20:00; PH off", "Mon", "12:00"), "Open until 8 PM");
});

test("open now: anything not understood is unknown, never open or closed", () => {
  for (const hours of [null, "", ";", "sunrise-sunset", "Apr-Oct: Mo-Su 10:00-20:00", "Mo-Fr 17:00+", '"by appointment"', "Mo-Fr", "10:00-20:00 || off", "Xx 10:00-12:00", "Mo[1] 10:00-12:00", "Mo 10:00-99:00"]) {
    assert.equal(openStatus(hours, at("Mon", "12:00")), null, String(hours));
    assert.equal(weekHours(hours), null, String(hours));
  }
});

test("week table", () => {
  const week = weekHours("Mo-Fr 11:00-02:00; Sa 00:00-24:00");
  assert.deepEqual(week.map((d) => d.text).slice(4), ["11 AM – 2 AM", "24 hours", "Closed"]);
});

test("the clock follows Central time, in summer and winter", () => {
  assert.deepEqual(regionNow(new Date("2026-07-01T04:30:00Z")), at("Tue", "23:30"));
  assert.deepEqual(regionNow(new Date("2026-01-01T06:00:00Z")), at("Thu", "00:00"));
});

test("shortest crawl order", () => {
  const stop = (id, lon) => ({ id, lat: 44.98, lon });
  const order = shortestOrder([stop("b", -93.27), stop("d", -93.25), stop("a", -93.28), stop("c", -93.26)]).map((s) => s.id).join("");
  assert.ok(order === "abcd" || order === "dcba", order);
  const eight = Array.from({ length: 8 }, (_, i) => stop(String(i), -93.2 - ((i * 5) % 8) / 100));
  assert.equal(new Set(shortestOrder(eight).map((s) => s.id)).size, 8);
});

const venue = { id: "1000", name: "Café Größe 🍺", type: "bar", lat: 44.977812, lon: -93.265011, address: "1 Main St", openingHours: "24/7" };

test("share links: round trips without private data", async () => {
  const hash = await shareHash({ kind: "venue", venue: { ...venue, notes: "secret", rating: 5 } });
  assert.ok(isShareHash(hash) && /^#share=[\w-]+$/.test(hash));
  const back = await readShareHash(hash);
  assert.equal(back.venue.name, venue.name);
  assert.equal(back.venue.lat, 44.97781);
  assert.ok(!JSON.stringify(back).includes("secret"));

  const list = await readShareHash(await shareHash({ kind: "list", venues: [venue, { ...venue, id: "way/5" }] }));
  assert.deepEqual(list.venues.map((v) => v.id), ["1000", "way/5"]);
});

test("share links: routes keep their shape and drop the origin's label", async () => {
  const coordinates = Array.from({ length: 400 }, (_, i) => [-93.265 + i * 0.00013, 44.9778 - i * 0.00007]);
  const route = { origin: { label: "Your location", lat: 44.9778, lon: -93.265 }, destination: { lat: 44.95, lon: -93.21 }, geometry: { type: "LineString", coordinates }, distanceMeters: 5000.4, durationSeconds: 3600.2 };
  const hash = await shareHash({ kind: "route", route });
  assert.ok(hash.length < 2000, `link is ${hash.length} long`);
  const back = await readShareHash(hash);
  assert.equal(back.route.geometry.coordinates.length, 400);
  back.route.geometry.coordinates.forEach(([lon, lat], i) => {
    assert.ok(Math.abs(lon - coordinates[i][0]) < 2e-5 && Math.abs(lat - coordinates[i][1]) < 2e-5);
  });
  assert.ok(!JSON.stringify(back).includes("Your location"));
  const crawl = await readShareHash(await shareHash({ kind: "route", route: { ...route, stops: [venue, { ...venue, id: "2", name: "B" }] } }));
  assert.equal(crawl.route.origin.name, venue.name);
  assert.equal(crawl.route.stops.length, 2);
});

// Builds a link the way an attacker would, skipping our packing.
async function forge(data) {
  const stream = new Blob([typeof data === "string" ? data : JSON.stringify(data)]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return "#share=" + Buffer.from(await new Response(stream).arrayBuffer()).toString("base64url");
}

test("share links: damaged and hostile links are rejected", async () => {
  for (const hash of ["", "#other", "#share=", "#share=!!!", "#share=AAAA", "#share=" + "A".repeat(40_000)]) {
    assert.equal(await readShareHash(hash), null);
  }
  const row = ["1", "Ok", "bar", 44.9, -93.2, ""];
  const bad = (i, value) => ({ k: "v", v: [row.map((x, j) => (i === j ? value : x))] });
  for (const data of [null, 5, {}, { k: "v", v: [] }, { k: "v", v: ["x"] }, bad(0, "constructor"), bad(0, "__proto__"), bad(0, null), bad(1, ""), bad(1, { a: 1 }), bad(3, "44"), bad(3, 900), bad(4, null),
    { k: "l", v: Array(101).fill(row) }, { k: "r", v: [], p: "", m: 1, s: 1 }, { k: "r", v: [], p: "??", m: "x", s: 1 }]) {
    assert.equal(await readShareHash(await forge(data)), null, JSON.stringify(data)?.slice(0, 60));
  }
  assert.equal(await readShareHash(await forge(" ".repeat(20_000_000) + "{}")), null);
  assert.equal((await readShareHash(await forge(bad(2, '"><img src=x>')))).venue.type, "");
  assert.equal((await readShareHash(await forge(row && { k: "v", v: [[...row.slice(0, 5), "a".repeat(5000)]] }))).venue.address.length, 200);
});
