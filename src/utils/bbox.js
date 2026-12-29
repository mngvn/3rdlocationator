// Boxes are { south, west, north, east } in degrees.

export function inBbox(box, { lat, lon }) {
  return lat >= box.south && lat <= box.north && lon >= box.west && lon <= box.east;
}

export function bboxContains(outer, inner) {
  return outer.south <= inner.south
      && outer.north >= inner.north
      && outer.west <= inner.west
      && outer.east >= inner.east;
}

// Grow a box around its middle: 1.3 makes it 30% wider and taller.
export function expandBbox(box, factor) {
  const latPad = ((box.north - box.south) * (factor - 1)) / 2;
  const lonPad = ((box.east - box.west) * (factor - 1)) / 2;
  return {
    south: box.south - latPad,
    north: box.north + latPad,
    west: box.west - lonPad,
    east: box.east + lonPad,
  };
}

export function bboxCenter(box) {
  return { lat: (box.south + box.north) / 2, lon: (box.west + box.east) / 2 };
}
