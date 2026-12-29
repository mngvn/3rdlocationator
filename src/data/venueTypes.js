import {
  Beer, Coffee, Dices, Drama, Film, GlassWater, Hamburger, IceCream, Mic2,
  Music, Palette, ShoppingBag, Soup, Tent, Trophy, Utensils, Wine,
} from "lucide-react";

// The one place venue types are defined. Filters, map pins, cards and the
// "add venue" form all read from here. Keys match the types that
// utils/overpass.js produces.
export const VENUE_TYPES = {
  bar:            { label: "Bar",            plural: "Bars",            color: "#d04040", icon: Wine },
  pub:            { label: "Pub",            plural: "Pubs",            color: "#c47d10", icon: Beer },
  biergarten:     { label: "Beer Garden",    plural: "Beer Gardens",    color: "#a37425", icon: Beer },
  restaurant:     { label: "Restaurant",     plural: "Restaurants",     color: "#2ea84a", icon: Utensils },
  fast_food:      { label: "Fast Food",      plural: "Fast Food",       color: "#e8623a", icon: Hamburger },
  food_court:     { label: "Food Court",     plural: "Food Courts",     color: "#c8521a", icon: Soup },
  cafe:           { label: "Cafe",           plural: "Cafes",           color: "#7e5b3e", icon: Coffee },
  ice_cream:      { label: "Ice Cream",      plural: "Ice Cream",       color: "#d977a8", icon: IceCream },
  nightclub:      { label: "Nightclub",      plural: "Nightclubs",      color: "#5e2a87", icon: Music },
  stripclub:      { label: "Adult Club",     plural: "Adult Clubs",     color: "#c92076", icon: Music },
  music_venue:    { label: "Music Venue",    plural: "Music Venues",    color: "#2a9d8f", icon: Mic2 },
  cinema:         { label: "Cinema",         plural: "Cinemas",         color: "#3a4a8a", icon: Film },
  theatre:        { label: "Theatre",        plural: "Theatres",        color: "#7e3a8e", icon: Drama },
  arts_centre:    { label: "Arts Centre",    plural: "Arts Centres",    color: "#3a9bd4", icon: Palette },
  events_venue:   { label: "Event Space",    plural: "Event Spaces",    color: "#226d8a", icon: Tent },
  sporting_arena: { label: "Sporting Arena", plural: "Sporting Arenas", color: "#b8302e", icon: Trophy },
  casino:         { label: "Casino",         plural: "Casinos",         color: "#a87d0c", icon: Dices },
  liquor_store:   { label: "Liquor Store",   plural: "Liquor Stores",   color: "#9560b8", icon: ShoppingBag },
  wine_shop:      { label: "Wine Shop",      plural: "Wine Shops",      color: "#7a1e3a", icon: GlassWater },
};

export const TYPE_KEYS = Object.keys(VENUE_TYPES);
