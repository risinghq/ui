// Whether the window is too narrow to set two panels side by side. For parts
// that render less there; a layout that only moves belongs in CSS.

const QUERY = "(width < 40rem)";

/** True under 40rem; false on the server. */
export function isNarrow(): boolean {
  return typeof window !== "undefined" && window.matchMedia(QUERY).matches;
}

/** Calls `fn` when the window crosses 40rem. Returns the unsubscribe. */
export function onNarrowChange(fn: () => void): () => void {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", fn);
  return () => media.removeEventListener("change", fn);
}
