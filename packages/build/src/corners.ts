/**
 * Runs in the page: names boxes in the corner of a rounded surface whose own
 * corner does not follow it. The two curves share a centre when the inner
 * radius is the outer one less the space between them.
 */
export function findUnmatchedCorners(): string[] {
  const MIN_BOX_PX = 8;
  const MIN_GAP_PX = 2;
  const MAX_UNEVEN_PX = 1.5;
  /** A corner this small reads as square, so it suits any wider gap. */
  const SMALL_RADIUS_PX = 4;
  const MAX_MISS_PX = 3;
  const CLEAR = /^(transparent|.*[,/] 0\))$/;

  const CORNERS = [
    { radius: "borderTopLeftRadius", x: "left", y: "top" },
    { radius: "borderTopRightRadius", x: "right", y: "top" },
    { radius: "borderBottomLeftRadius", x: "left", y: "bottom" },
    { radius: "borderBottomRightRadius", x: "right", y: "bottom" },
  ] as const;
  type Corner = (typeof CORNERS)[number];

  const isDrawn = (el: Element) => {
    if (el.matches("img, video, canvas")) return true;

    const style = getComputedStyle(el);
    const hasFill =
      style.backgroundImage !== "none" || !CLEAR.test(style.backgroundColor);
    const hasEdge = (["Top", "Bottom"] as const).some(
      (side) =>
        Number.parseFloat(style[`border${side}Width`]) > 0 &&
        !CLEAR.test(style[`border${side}Color`]),
    );
    return hasFill || hasEdge;
  };

  const radiusOf = (el: Element, { radius }: Corner) => {
    const value = getComputedStyle(el)[radius];
    const box = el.getBoundingClientRect();
    const shortSide = Math.min(box.width, box.height);
    const px = value.includes("%")
      ? (Number.parseFloat(value) / 100) * shortSide
      : Number.parseFloat(value);
    return {
      px: Math.min(px, shortSide / 2),
      isRound: px >= shortSide / 2 - 0.5,
    };
  };

  /** How far inside the outer box a corner sits, or none when it is uneven. */
  const gapAt = (inner: DOMRect, outer: DOMRect, { x, y }: Corner) => {
    const across = (inner[x] - outer[x]) * (x === "left" ? 1 : -1);
    const down = (inner[y] - outer[y]) * (y === "top" ? 1 : -1);
    return Math.abs(across - down) <= MAX_UNEVEN_PX
      ? (across + down) / 2
      : undefined;
  };

  const nameOf = (el: Element) => {
    const slot = el.getAttribute("data-slot");
    const [firstClass] = el.classList;
    return slot ?? (firstClass ? `.${firstClass}` : el.localName);
  };

  const drawn = new Set(
    [...document.body.querySelectorAll("*")].filter((el) => {
      const box = el.getBoundingClientRect();
      return (
        box.width > MIN_BOX_PX &&
        box.height > MIN_BOX_PX &&
        !el.parentElement?.closest("svg") &&
        el.checkVisibility({ visibilityProperty: true }) &&
        isDrawn(el)
      );
    }),
  );

  const surfaceOf = (el: Element) => {
    let at = el.parentElement;
    while (at && !drawn.has(at)) at = at.parentElement;
    return at;
  };

  const missAt = (el: Element, surface: Element, corner: Corner) => {
    const gap = gapAt(
      el.getBoundingClientRect(),
      surface.getBoundingClientRect(),
      corner,
    );
    const outer = radiusOf(surface, corner);
    const inner = radiusOf(el, corner);
    if (gap === undefined || gap < MIN_GAP_PX || gap >= outer.px) return;
    // A pill or a circle is a shape of its own, not a corner that follows.
    if (inner.isRound || outer.isRound) return;

    const fit = outer.px - gap;
    const isFitting =
      inner.px >= fit - MAX_MISS_PX &&
      inner.px <= Math.max(fit, SMALL_RADIUS_PX) + MAX_MISS_PX;
    return isFitting ? undefined : { inner, fit };
  };

  const found = new Map<string, string>();
  for (const el of drawn) {
    const surface = surfaceOf(el);
    if (!surface) continue;

    for (const corner of CORNERS) {
      const miss = missAt(el, surface, corner);
      if (!miss) continue;

      const pair = `${nameOf(el)} in ${nameOf(surface)}`;
      const fit = Math.max(Math.round(miss.fit), SMALL_RADIUS_PX);
      found.set(
        pair,
        `${pair} is ${Math.round(miss.inner.px)} px, ${fit} px fits`,
      );
      break;
    }
  }
  if (!found.size) return [];

  const named = [...found.values()].slice(0, 4).join("; ");
  return [
    `a corner that does not follow the box around it: ${named}; use data-nest or var(--radius-inner)`,
  ];
}
