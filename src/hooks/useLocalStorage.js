import { useCallback, useRef, useState } from "react";

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  // Updater functions must see the newest value, not the one from the render
  // that created them: venue loads finish seconds later and would otherwise
  // overwrite anything the user saved in the meantime.
  const latest = useRef(value);

  const setStoredValue = useCallback((next) => {
    latest.current = typeof next === "function" ? next(latest.current) : next;
    setValue(latest.current);
    try {
      localStorage.setItem(key, JSON.stringify(latest.current));
    } catch {
      // Storage full or blocked (private browsing): it still works until the page is closed.
    }
  }, [key]);

  return [value, setStoredValue];
}
