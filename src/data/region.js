// The area the app is about. To move it to another city, change this file.
export const REGION = {
  name: "Twin Cities",
  center: [44.963, -93.185],
  zoom: 11,
  timeZone: "America/Chicago",
  // The seven-county metro. Place search stays inside it.
  bbox: { south: 44.47, west: -94.02, north: 45.42, east: -92.73 },
  neighborhoods: [
    { name: "North Loop", lat: 44.987, lon: -93.277 },
    { name: "Northeast", lat: 44.9995, lon: -93.2605 },
    { name: "Downtown Mpls", lat: 44.9765, lon: -93.2715 },
    { name: "Dinkytown", lat: 44.9812, lon: -93.2358 },
    { name: "Cedar-Riverside", lat: 44.9693, lon: -93.2475 },
    { name: "Uptown", lat: 44.9485, lon: -93.2982 },
    { name: "Lyn-Lake", lat: 44.9483, lon: -93.288 },
    { name: "Lowertown", lat: 44.9492, lon: -93.0855 },
    { name: "West 7th", lat: 44.939, lon: -93.111 },
    { name: "Cathedral Hill", lat: 44.9466, lon: -93.1175 },
    { name: "Grand Avenue", lat: 44.94, lon: -93.1365 },
  ],
};
