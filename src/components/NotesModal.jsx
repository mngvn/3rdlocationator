import { useState } from "react";
import Modal from "./Modal";

export default function NotesModal({ venue, existing, onSave, onClose }) {
  const [notes, setNotes] = useState(existing);

  return (
    <Modal title={`Notes for ${venue.name}`} onClose={onClose}>
      <textarea
        aria-label="Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="What to order, who you went with, the vibe…"
        rows={7}
        data-autofocus
      />
      <div className="modal-actions">
        <button type="button" onClick={onClose}>Cancel</button>
        <button type="button" className="btn-primary" onClick={() => { onSave(notes); onClose(); }}>Save</button>
      </div>
    </Modal>
  );
}
