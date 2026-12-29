import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { DAYS } from "../utils/openingHours.js";
import { safeWebUrl } from "../utils/safeUrl.js";
import Modal from "./Modal";

const STATUS_OPTIONS = [
  { value: "known", label: "Has one" },
  { value: "none", label: "Doesn't have one" },
  { value: "unknown", label: "Couldn't find out" },
];

const newEntry = () => ({ days: [], start: "16:00", end: "18:00", note: "" });

function searchUrl(venue) {
  const q = [venue.name, "happy hour", venue.address].filter(Boolean).join(" ");
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export default function HappyHourModal({ venue, existing, onSave, onClose }) {
  const website = safeWebUrl(venue.website);
  const [status, setStatus] = useState(existing?.status || "known");
  const [entries, setEntries] = useState(existing?.entries?.length ? existing.entries : [newEntry()]);
  const [error, setError] = useState(null);

  function update(idx, patch) {
    setEntries((prev) => prev.map((e, i) => (i === idx ? { ...e, ...patch } : e)));
    setError(null);
  }

  function toggleDay(idx, day) {
    const { days } = entries[idx];
    update(idx, { days: days.includes(day) ? days.filter((d) => d !== day) : [...days, day] });
  }

  function handleSave() {
    if (status === "known") {
      if (entries.some((e) => !e.days.length)) return setError("Pick at least one day for each time.");
      if (entries.some((e) => !e.start || !e.end)) return setError("Fill in a start and end time.");
    }
    onSave({ status, entries: status === "known" ? entries : [], source: "manual" });
    onClose();
  }

  return (
    <Modal title={`Happy hour at ${venue.name}`} onClose={onClose}>
      {existing?.source === "osm" && (
        <p className="note">From OpenStreetMap: {existing.raw}</p>
      )}

      <div className="link-row">
        <a href={searchUrl(venue)} target="_blank" rel="noopener noreferrer" className="btn">
          <ExternalLink size={14} /> Look it up
        </a>
        {website && (
          <a href={website} target="_blank" rel="noopener noreferrer" className="btn">
            <ExternalLink size={14} /> Venue website
          </a>
        )}
      </div>

      <div className="segmented" role="radiogroup" aria-label="Does this venue have a happy hour?">
        {STATUS_OPTIONS.map((opt) => (
          <label key={opt.value} className={status === opt.value ? "active" : ""}>
            <input
              type="radio"
              name="hh-status"
              checked={status === opt.value}
              onChange={() => { setStatus(opt.value); setError(null); }}
            />
            {opt.label}
          </label>
        ))}
      </div>

      {status === "known" && (
        <>
          {entries.map((entry, idx) => (
            <div className="hh-entry" key={idx}>
              <div className="pills">
                {DAYS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`pill ${entry.days.includes(d) ? "active" : ""}`}
                    aria-pressed={entry.days.includes(d)}
                    onClick={() => toggleDay(idx, d)}
                  >{d}</button>
                ))}
              </div>
              <div className="hh-times">
                <input type="time" aria-label="Start" value={entry.start} onChange={(e) => update(idx, { start: e.target.value })} />
                <span>to</span>
                <input type="time" aria-label="End" value={entry.end} onChange={(e) => update(idx, { end: e.target.value })} />
              </div>
              <input
                type="text"
                aria-label="Deal"
                placeholder="Deal, e.g. $3 drafts, half-off apps"
                value={entry.note}
                onChange={(e) => update(idx, { note: e.target.value })}
              />
              {entries.length > 1 && (
                <button type="button" className="btn-danger" onClick={() => setEntries(entries.filter((_, i) => i !== idx))}>
                  Remove this time
                </button>
              )}
            </div>
          ))}
          <button type="button" className="btn-quiet" onClick={() => setEntries([...entries, newEntry()])}>+ Add another time</button>
        </>
      )}

      {error && <p className="error" role="alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" onClick={onClose}>Cancel</button>
        <button type="button" className="btn-primary" onClick={handleSave}>Save</button>
      </div>
    </Modal>
  );
}
