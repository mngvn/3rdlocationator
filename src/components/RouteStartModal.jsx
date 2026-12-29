import { House, MapPin } from "lucide-react";
import { formatPoint } from "../utils/routing.js";
import Modal from "./Modal";

export default function RouteStartModal({ home, onStartFromHome, onPickOnMap, onClose }) {
  return (
    <Modal title="Where are you starting from?" onClose={onClose}>
      <div className="choices">
        {home && (
          <button type="button" className="choice" onClick={onStartFromHome}>
            <House size={18} />
            <span><strong>Your searched location</strong><small>{formatPoint(home)}</small></span>
          </button>
        )}
        <button type="button" className="choice" onClick={onPickOnMap}>
          <MapPin size={18} />
          <span><strong>Somewhere else</strong><small>Choose a point on the map</small></span>
        </button>
      </div>
    </Modal>
  );
}
