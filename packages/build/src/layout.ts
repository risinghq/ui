/**
 * Runs in the page: names headings that start close to one another but not at
 * one line, which reads as a mistake. A heading far from the rest is a choice.
 */
export function findUnevenEdges(): string[] {
  const MIN_GAP_PX = 12;
  const MAX_GAP_PX = 60;
  const LEFT_SHARE = 0.25;

  // The heading's box is as wide as its column, so measure its words.
  const startOf = (heading: Element) => {
    const range = document.createRange();
    range.selectNodeContents(heading);
    return range.getBoundingClientRect().left;
  };

  const starts = [...document.querySelectorAll("h1, h2")]
    .filter(
      (heading) =>
        heading.checkVisibility({ visibilityProperty: true }) &&
        !/center|right|end/.test(getComputedStyle(heading).textAlign),
    )
    .map((heading) => ({
      words: heading.textContent.trim().replaceAll(/\s+/g, " ").slice(0, 32),
      left: Math.round(startOf(heading)),
    }))
    .filter(({ left }) => left >= 0 && left < innerWidth * LEFT_SHARE)
    .sort((a, b) => a.left - b.left);

  const uneven = starts.findIndex(({ left }, i) => {
    const gap = left - (starts[i - 1]?.left ?? left);
    return gap >= MIN_GAP_PX && gap <= MAX_GAP_PX;
  });
  if (uneven < 0) return [];

  const named = [starts[uneven - 1]!, starts[uneven]!].map(
    ({ words, left }) => `"${words}" at ${left} px`,
  );
  return [
    `headings start at different left edges: ${named.join(", ")}; start every section at one line`,
  ];
}

/**
 * Runs in the page: names tall stretches with everything in their left half. A
 * narrow column beside an empty half looks unfinished on a wide screen.
 */
export function findEmptySides(): string[] {
  const BAND_PX = 20;
  const MIN_STRETCH_PX = 400;
  const MIN_FILLED = 0.5;
  const LEFT_PART = 0.55;
  const FULL_WIDTH = 0.95;

  /** The right edge of what each horizontal band of the page shows. */
  const reach = Array.from(
    { length: Math.ceil(document.documentElement.scrollHeight / BAND_PX) },
    () => 0,
  );
  const firstWords = new Map<number, string>();

  const bandAt = (y: number) =>
    Math.min(
      Math.max(Math.floor((y + scrollY) / BAND_PX), 0),
      reach.length - 1,
    );
  const show = (box: DOMRect) => {
    if (box.width < 2 || box.height < 2) return;
    const last = bandAt(box.bottom - 1);
    for (let band = bandAt(box.top); band <= last; band++)
      reach[band] = Math.max(reach[band]!, box.right);
  };

  // The colour of a full-width section is its ground. A rule between rows is
  // no content either, so only a box with a fill or a right edge counts.
  const isDrawn = (el: Element, box: DOMRect) => {
    if (el.matches("svg, img, canvas, video, input, select, textarea, button"))
      return true;
    const { backgroundImage, backgroundColor, borderRightWidth } =
      getComputedStyle(el);
    if (box.width >= innerWidth * FULL_WIDTH)
      return backgroundImage.includes("url(");
    return (
      backgroundImage !== "none" ||
      !/^(transparent|rgba\(.*, 0\))$/.test(backgroundColor) ||
      Number.parseFloat(borderRightWidth) > 0
    );
  };

  // Content that fades in on scroll is there, so opacity does not hide it.
  const elements = [...document.body.querySelectorAll("*")].filter(
    (el) =>
      el.checkVisibility({ visibilityProperty: true }) &&
      !el.parentElement?.closest("svg"),
  );
  for (const el of elements) {
    const box = el.getBoundingClientRect();
    if (isDrawn(el, box)) show(box);

    for (const node of el.childNodes) {
      const words = node.textContent?.trim();
      if (node.nodeType !== Node.TEXT_NODE || !words) continue;

      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()];
      lines.forEach(show);
      if (lines[0]) {
        const band = bandAt(lines[0].top);
        if (!firstWords.has(band)) firstWords.set(band, words);
      }
    }
  }

  const stretches: { from: number; to: number }[] = [];
  let open: { from: number; to: number } | undefined;
  reach.forEach((right, band) => {
    if (!right) return;
    if (right > innerWidth * LEFT_PART) {
      open = undefined;
    } else if (open) {
      open.to = band;
    } else {
      open = { from: band, to: band };
      stretches.push(open);
    }
  });

  const heightOf = ({ from, to }: { from: number; to: number }) =>
    (to - from + 1) * BAND_PX;
  const wordsIn = ({ from, to }: { from: number; to: number }) => {
    for (let band = from; band <= to; band++) {
      const words = firstWords.get(band);
      if (words) return `"${words.replaceAll(/\s+/g, " ").slice(0, 32)}"`;
    }
    return "a picture";
  };
  // One heading in a tall gap is a pause between sections, not a column.
  const isColumn = ({ from, to }: { from: number; to: number }) => {
    const bands = reach.slice(from, to + 1);
    return bands.filter(Boolean).length >= bands.length * MIN_FILLED;
  };
  const named = stretches
    .filter((stretch) => heightOf(stretch) >= MIN_STRETCH_PX)
    .filter(isColumn)
    .map((stretch) => `${heightOf(stretch)} px from ${wordsIn(stretch)}`);
  if (!named.length) return [];

  return [
    `everything sits in the left half of the page for ${named.join(", ")}; use the full width: larger entries, columns, or a picture beside them`,
  ];
}
