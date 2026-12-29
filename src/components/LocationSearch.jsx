import { useEffect, useMemo, useRef, useState } from "react";
import { History, LocateFixed, MapPin, Search } from "lucide-react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { suggestPlaces, upgradeSavedPlace } from "../utils/places.js";

const RECENT_LIMIT = 6;
const DEBOUNCE_MS = 300;
const MIN_QUERY = 3;

// Bold the part of `text` that matches `q`.
function Highlighted({ text, q }) {
  const idx = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (idx < 0) return text;
  return <>{text.slice(0, idx)}<mark>{text.slice(idx, idx + q.length)}</mark>{text.slice(idx + q.length)}</>;
}

// Calls onPlace(place) for a picked suggestion, onQuery(text) for free text,
// and onNearMe() for the location button.
export default function LocationSearch({ onPlace, onQuery, onNearMe, busy }) {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useLocalStorage("bh_recent_searches", []);
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);
  const typedRef = useRef(""); // what the user typed, without the autocompleted tail
  const pending = useRef({ timer: null, controller: null });

  const recents = useMemo(() => (saved || []).map(upgradeSavedPlace).filter((p) => p?.label), [saved]);
  const showingRecents = !typedRef.current.trim() && !suggestions.length;
  const displayed = showingRecents ? recents : suggestions;
  const isOpen = open && displayed.length > 0;

  function cancelPending() {
    clearTimeout(pending.current.timer);
    pending.current.controller?.abort();
  }

  useEffect(() => {
    function handleOutside(e) {
      if (!wrapperRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", handleOutside);
    return () => { document.removeEventListener("pointerdown", handleOutside); cancelPending(); };
  }, []);

  // Complete the text inline with the top suggestion, leaving the tail selected.
  useEffect(() => {
    const typed = typedRef.current;
    const top = suggestions[0]?.name;
    if (!top || !open || top.length <= typed.length || !top.toLowerCase().startsWith(typed.toLowerCase())) return;
    const completed = typed + top.slice(typed.length);
    setInput(completed);
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(typed.length, completed.length));
  }, [suggestions]);

  function requestSuggestions(q) {
    cancelPending();
    if (q.trim().length < MIN_QUERY) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      suggestPlaces(q.trim(), controller.signal)
        .then((places) => { setSuggestions(places); setActiveIdx(-1); })
        .catch(() => { if (!controller.signal.aborted) setSuggestions([]); });
    }, DEBOUNCE_MS);
    pending.current = { timer, controller };
  }

  function handleInput(e) {
    const text = e.target.value;
    typedRef.current = text;
    setInput(text);
    setOpen(true);
    if (e.nativeEvent.inputType?.startsWith("delete")) {
      // Completing again right after a delete would undo it.
      cancelPending();
      setSuggestions([]);
    } else {
      requestSuggestions(text);
    }
  }

  function close(text) {
    cancelPending();
    typedRef.current = text;
    setInput(text);
    setSuggestions([]);
    setActiveIdx(-1);
    setOpen(false);
  }

  function pick(place) {
    close(place.name);
    inputRef.current?.blur();
    setSaved([place, ...recents.filter((r) => r.label !== place.label)].slice(0, RECENT_LIMIT));
    onPlace(place);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    const match = isOpen && (displayed[activeIdx] || suggestions.find((s) => s.name.toLowerCase() === q.toLowerCase()));
    if (match) return pick(match);
    close(q);
    inputRef.current?.blur();
    onQuery(q);
  }

  function handleKeyDown(e) {
    const el = inputRef.current;
    if (e.key === "ArrowRight" || e.key === "Tab") {
      // Accept the completed tail
      if (el.selectionStart < el.selectionEnd && el.selectionEnd === input.length && typedRef.current !== input) {
        e.preventDefault();
        typedRef.current = input;
        el.setSelectionRange(input.length, input.length);
      }
    } else if (e.key === "Escape") {
      close(typedRef.current);
    } else if (isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIdx((i) => Math.max(-1, Math.min(i + step, displayed.length - 1)));
    } else if (e.key === "Enter" && isOpen && displayed[activeIdx]) {
      e.preventDefault();
      pick(displayed[activeIdx]);
    }
  }

  return (
    <form className="location-search" role="search" onSubmit={handleSubmit} ref={wrapperRef}>
      <Search size={16} aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Neighborhood or address"
        aria-expanded={isOpen}
        aria-controls="place-options"
        aria-autocomplete="both"
        aria-activedescendant={isOpen && activeIdx >= 0 ? `place-${activeIdx}` : undefined}
        placeholder="Area or address"
        value={input}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        onFocus={() => setOpen(true)}
        onBlur={(e) => { if (e.relatedTarget && !wrapperRef.current.contains(e.relatedTarget)) setOpen(false); }}
        autoComplete="off"
        spellCheck={false}
      />
      <button type="submit" className="btn-primary" disabled={busy || !input.trim()}>Go</button>
      <button type="button" className="near-me" disabled={busy} onClick={() => { close(""); onNearMe(); }} aria-label="Near me" title="Near me">
        {busy ? <span className="spinner" /> : <LocateFixed size={18} />}
      </button>
      {isOpen && (
        <div className="autocomplete">
          {showingRecents && (
            <div className="autocomplete-header">
              <span>Recent</span>
              <button type="button" className="btn-quiet" onClick={() => setSaved([])}>Clear</button>
            </div>
          )}
          <ul id="place-options" role="listbox" aria-label="Places">
            {displayed.map((place, i) => (
              <li
                key={place.id}
                id={`place-${i}`}
                role="option"
                aria-selected={i === activeIdx}
                onMouseDown={(e) => { e.preventDefault(); pick(place); }}
                onMouseEnter={() => setActiveIdx(i)}
              >
                {showingRecents ? <History size={15} /> : <MapPin size={15} />}
                <span>
                  <strong><Highlighted text={place.name} q={showingRecents ? "" : typedRef.current.trim()} /></strong>
                  <small>{place.region}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
