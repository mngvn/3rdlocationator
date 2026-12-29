// Links that come from map data and event feeds are written by strangers:
// OpenStreetMap lets anyone set a venue's website, "javascript:..." included.
// Returns an http(s) address that is safe to put in an href, or null.
export function safeWebUrl(value) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return null;
  // "www.example.com" is a common way to write one; a port is not a scheme.
  const hasScheme = /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(text);
  try {
    const url = new URL(hasScheme ? text : `https://${text.replace(/^\/\//, "")}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
