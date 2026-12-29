import { ArrowDown, ArrowUp, X } from "lucide-react";
import { shortestOrder } from "../utils/crawl.js";
import OpenStatus from "./OpenStatus";

export default function CrawlPlanner({ stops, now, busy, onChange, onSelect, onMap }) {
  function move(from, to) {
    const next = [...stops];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }

  return (
    <section className="route-card" aria-label="Your crawl">
      <header>
        <strong>Your crawl</strong>
        <button type="button" className="btn-quiet" onClick={() => onChange([])}>Clear</button>
      </header>
      <ol className="stops">
        {stops.map((v, i) => (
          <li key={v.id}>
            <button type="button" className="stop-name" onClick={() => onSelect(v)}>
              <strong>{v.name}</strong> <OpenStatus hours={v.openingHours} now={now} />
            </button>
            <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${v.name} earlier`}><ArrowUp size={16} /></button>
            <button type="button" className="icon-btn" disabled={i === stops.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${v.name} later`}><ArrowDown size={16} /></button>
            <button type="button" className="icon-btn" onClick={() => onChange(stops.filter((s) => s !== v))} aria-label={`Remove ${v.name}`}><X size={16} /></button>
          </li>
        ))}
      </ol>
      {stops.length < 2 ? <p>Add at least one more stop to map the walk.</p> : (
        <div className="link-row">
          <button type="button" className="btn-primary" disabled={busy} onClick={onMap}>{busy ? "Finding a route…" : "Map the walk"}</button>
          {stops.length > 2 && <button type="button" onClick={() => onChange(shortestOrder(stops))}>Shortest order</button>}
        </div>
      )}
    </section>
  );
}
