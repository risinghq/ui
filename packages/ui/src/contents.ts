// A contents rail's behaviour, for any framework's markup: the link to the
// section the reader is in gets aria-current="location". The links are read
// once, so markup with new links needs a new call.
//
// The markup, inside the nav: one `a[href^="#"]` per section, in document
// order. A section counts as reached once its top passes the upper 30% of the
// scroller, and the current section is the last one reached.

function scroller(el: Element): Element | null {
  for (
    let node = el.parentElement;
    node && node !== document.body;
    node = node.parentElement
  ) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
}

/** Marks the current link in `nav`. Returns the teardown. */
export function contents(nav: HTMLElement): () => void {
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const targets = new Map<Element, HTMLAnchorElement>();
  for (const link of links) {
    const id = decodeURIComponent(link.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target) targets.set(target, link);
  }
  const first = targets.keys().next().value;
  if (!first) return () => {};

  const reached = new Set<Element>();
  const mark = () => {
    let current: HTMLAnchorElement | undefined;
    for (const [target, link] of targets) {
      if (reached.has(target)) current = link;
    }
    for (const link of links) {
      if (link === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const top = entry.rootBounds?.top ?? 0;
        if (entry.isIntersecting || entry.boundingClientRect.top < top)
          reached.add(entry.target);
        else reached.delete(entry.target);
      }
      mark();
    },
    { root: scroller(first), rootMargin: "0px 0px -70% 0px" },
  );
  for (const target of targets.keys()) observer.observe(target);
  return () => observer.disconnect();
}
