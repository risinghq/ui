// Whether scenes animate. Two switches turn motion off: the reader's
// prefers-reduced-motion setting, and `data-motion="off"` on <html>, a page's
// own kill switch. Both are read on every frame, so a change applies at once.

const QUERY = "(prefers-reduced-motion: reduce)";

let query: MediaQueryList | undefined;

function media(): MediaQueryList {
  query ??= window.matchMedia(QUERY);
  return query;
}

/** True when scenes may animate; false on the server. */
export function motionAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.motion === "off") return false;
  return !media().matches;
}

/** Calls `fn` when either switch changes. Returns the unsubscribe. */
export function onMotionChange(fn: () => void): () => void {
  const m = media();
  m.addEventListener("change", fn);
  const attr = new MutationObserver(fn);
  attr.observe(document.documentElement, { attributeFilter: ["data-motion"] });
  return () => {
    m.removeEventListener("change", fn);
    attr.disconnect();
  };
}
