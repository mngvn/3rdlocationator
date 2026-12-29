import { useState } from "react";
import { TYPE_KEYS, VENUE_TYPES } from "../data/venueTypes";
import { findPlace } from "../utils/places.js";
import Modal from "./Modal";

// `spot` is where the venue goes when no address is given:
// { lat, lon, clicked } or null if the user must type an address.
export default function CustomVenueModal({ spot, onSave, onClose }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("bar");
  const [address, setAddress] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    let location = spot;
    if (address.trim()) {
      setSaving(true);
      try {
        location = await findPlace(address.trim());
        if (!location) setError("Couldn't find that address. Try adding the city.");
      } catch {
        location = null;
        setError("Address lookup isn't responding. Try again in a moment.");
      }
      setSaving(false);
      if (!location) return;
    }

    onSave({
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim(),
      type,
      lat: location.lat,
      lon: location.lon,
      address: address.trim() || null,
      cuisine: cuisine.trim() || null,
      custom: true,
    });
    onClose();
  }

  return (
    <Modal title="Add a venue" onClose={onClose}>
      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Name</span>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Joe's Tavern" data-autofocus />
        </label>
        <label className="field">
          <span>Type</span>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPE_KEYS.map((key) => <option key={key} value={key}>{VENUE_TYPES[key].label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Address{spot ? " (optional)" : ""}</span>
          <input
            type="text"
            required={!spot}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={!spot ? "123 Main St, City" : spot.clicked ? "Leave blank to use the spot you clicked" : "Leave blank to use the middle of the map"}
          />
        </label>
        <label className="field">
          <span>Known for (optional)</span>
          <input type="text" value={cuisine} onChange={(e) => setCuisine(e.target.value)} placeholder="Dive bar, tacos, rooftop" />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving || !name.trim()}>
            {saving ? "Finding address…" : "Add venue"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
