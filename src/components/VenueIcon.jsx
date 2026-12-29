import { House, MapPin } from "lucide-react";
import { TYPE_KEYS, VENUE_TYPES } from "../data/venueTypes";

export function VenueIcon({ type, size = 18, strokeWidth = 2 }) {
  const Icon = VENUE_TYPES[type]?.icon || MapPin;
  return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}

// Leaflet markers take raw HTML, not React elements. This renders every icon
// once into a hidden sprite so a marker can point at it with <use>.
export function VenueIconSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      {TYPE_KEYS.map((type) => (
        <symbol key={type} id={`pin-${type}`} viewBox="0 0 24 24">
          <VenueIcon type={type} size={24} strokeWidth={2.4} />
        </symbol>
      ))}
      <symbol id="pin-default" viewBox="0 0 24 24"><MapPin size={24} strokeWidth={2.4} /></symbol>
      <symbol id="pin-home" viewBox="0 0 24 24"><House size={24} strokeWidth={2.4} /></symbol>
    </svg>
  );
}

export function pinIconHtml(type, size = 16) {
  const id = type === "home" || VENUE_TYPES[type] ? type : "default";
  return `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#pin-${id}"/></svg>`;
}
