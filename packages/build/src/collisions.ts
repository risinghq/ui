/**
 * Finds what touches or covers something it should not on a rendered page: text
 * over text, a line through text, text cut off or outside its control, and a
 * control against a line.
 *
 * Runs in the page, so it uses nothing from outside its own body.
 */
export function findCollisions(): string[] {
  interface Box {
    left: number;
    top: number;
    right: number;
    bottom: number;
  }
  interface TextLine {
    el: Element;
    words: string;
    /** The whole line, and the part its letters fill. */
    box: Box;
    ink: Box;
  }
  interface Stroke {
    el: Element;
    points: Array<[number, number]>;
  }

  /** Letters fill the line's box less this much at its top and bottom. */
  const INK_TOP = 0.28;
  const INK_BOTTOM = 0.26;
  const MIN_OVERLAP_PX = 3;
  const MIN_LOST_INK_PX = 0.5;
  /** From this size a line's box holds much empty room, so it tells nothing. */
  const DISPLAY_TEXT_PX = 24;
  const MAX_SHARED_LINE = 0.25;
  const MIN_CROSSING_PX = 4;
  const THIN_PX = 3;
  /** A thicker border is a shape, such as a triangle made of borders. */
  const MAX_LINE_PX = 12;
  const LINE_LENGTH_PX = 14;
  const SAMPLE_PX = 1;
  const MIN_GAP_PX = 3;
  const MIN_LABEL_GAP_PX = 2;
  const MIN_BUTTON_GAP_PX = 4;
  /** A thinner outline in the ground's colour leaves the line touching. */
  const MIN_HALO_PX = 4;
  const CONTROL = "button, [role=button], a, input, select, textarea";

  const boxOf = (el: Element) => el.getBoundingClientRect();
  const overlapX = (a: Box, b: Box) =>
    Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const overlapY = (a: Box, b: Box) =>
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  const intersection = (a: Box, b: Box): Box => ({
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  });
  const related = (a: Element, b: Element) => a.contains(b) || b.contains(a);

  const canvas = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!;
  const alphaCache = new Map<string, number>();
  const alpha = (colour: string) => {
    const known = alphaCache.get(colour);
    if (known !== undefined) return known;

    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = "transparent";
    canvas.fillStyle = colour;
    canvas.fillRect(0, 0, 1, 1);
    const value = canvas.getImageData(0, 0, 1, 1).data[3]! / 255;
    alphaCache.set(colour, value);
    return value;
  };

  const isShown = (el: Element) =>
    el.checkVisibility({
      opacityProperty: true,
      visibilityProperty: true,
      contentVisibilityAuto: true,
    });
  // What stays in place while the page scrolls passes over everything.
  const isPinned = (el: Element) => {
    for (let at: Element | null = el; at; at = at.parentElement) {
      const { position, animationName } = getComputedStyle(at);
      if (position === "fixed" || position === "sticky") return true;
      if (animationName !== "none" && at.getAnimations().length) return true;
    }
    return false;
  };

  /** The nearest ancestor that hides what leaves it, or null when one scrolls. */
  const clipOf = (el: Element): Box | null => {
    let clip: Box = { left: -1e6, top: -1e6, right: 1e6, bottom: 1e6 };
    for (let at = el.parentElement; at; at = at.parentElement) {
      if (at === document.body || at === document.documentElement) break;
      const { overflowX, overflowY } = getComputedStyle(at);
      if (/auto|scroll/.test(overflowX + overflowY)) return null;
      if (/hidden|clip/.test(overflowX + overflowY))
        clip = intersection(clip, boxOf(at));
    }
    return clip;
  };

  const shownElements = [...document.body.querySelectorAll("*")].filter(
    (el) =>
      !el.closest("script, style, option, template, noscript") && isShown(el),
  );

  const textLines = (): { lines: TextLine[]; cut: Set<string> } => {
    const lines: TextLine[] = [];
    const cut = new Set<string>();

    for (const el of shownElements) {
      const nodes = [...el.childNodes].filter(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      );
      const own = boxOf(el);
      if (!nodes.length || own.width <= 1 || own.height <= 1) continue;
      if (isPinned(el)) continue;

      const { overflowX, overflowY, textOverflow, letterSpacing } =
        getComputedStyle(el);
      // Tracking also follows the last letter, where nothing is drawn.
      const tracking = Math.max(Number.parseFloat(letterSpacing) || 0, 0);
      const clip = clipOf(el);
      const sight =
        clip && /hidden|clip/.test(overflowY) ? intersection(clip, own) : clip;

      for (const node of nodes) {
        const words = node.textContent!.trim().replaceAll(/\s+/g, " ");
        const range = document.createRange();
        range.selectNodeContents(node);

        for (const rect of range.getClientRects()) {
          if (rect.width < 2 || rect.height < 2) continue;
          const seen = clip ? intersection(rect, clip) : rect;
          if (seen.right <= seen.left || seen.bottom <= seen.top) continue;

          const lost = rect.width - (seen.right - seen.left);
          if (lost > MIN_OVERLAP_PX) cut.add(words);

          const inkTop = rect.top + rect.height * INK_TOP;
          const inkBottom = rect.bottom - rect.height * INK_BOTTOM;
          if (sight) {
            // A line wholly out of sight is hidden on purpose, as in a clamp.
            if (inkBottom <= sight.top || inkTop >= sight.bottom) continue;
            const lostInk = Math.max(
              sight.top - inkTop,
              inkBottom - sight.bottom,
            );
            if (lostInk > MIN_LOST_INK_PX) cut.add(words);
          }

          lines.push({
            el,
            words,
            box: seen,
            ink: {
              left: seen.left,
              right: seen.right - tracking,
              top: seen.top + rect.height * INK_TOP,
              bottom: seen.bottom - rect.height * INK_BOTTOM,
            },
          });
        }
      }

      const hides = /hidden|clip/.test(overflowX) || textOverflow !== "clip";
      if (hides && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 1)
        cut.add(nodes[0]!.textContent!.trim());
    }
    return { lines, cut };
  };

  const segment = (x1: number, y1: number, x2: number, y2: number) => {
    const steps = Math.max(1, Math.hypot(x2 - x1, y2 - y1) / SAMPLE_PX);
    return Array.from(
      { length: Math.floor(steps) + 1 },
      (_, step): [number, number] => [
        x1 + ((x2 - x1) * step) / steps,
        y1 + ((y2 - y1) * step) / steps,
      ],
    );
  };

  const drawnStroke = (el: SVGGeometryElement): Stroke | undefined => {
    const style = getComputedStyle(el);
    if (style.stroke === "none" || alpha(style.stroke) < 0.25) return undefined;
    if (Number(style.strokeOpacity) * Number(style.opacity) < 0.25)
      return undefined;
    const matrix = el.getScreenCTM();
    if (!matrix || el.closest("defs, clipPath, mask, pattern, symbol"))
      return undefined;

    const length = el.getTotalLength();
    const scale = Math.hypot(matrix.a, matrix.b) || 1;
    if (length * scale < LINE_LENGTH_PX) return undefined;
    const step = Math.max(SAMPLE_PX / scale, length / 4000);
    const points: Array<[number, number]> = [];
    for (let at = 0; at <= length; at += step) {
      const point = el.getPointAtLength(at).matrixTransform(matrix);
      points.push([point.x, point.y]);
    }
    return { el, points };
  };

  /** A frame or a rule is often a pseudo-element placed inside its owner. */
  const pseudoStrokes = (el: Element): Stroke[] =>
    ["::before", "::after"].flatMap((part) => {
      const style = getComputedStyle(el, part);
      const isPlaced =
        !/^(none|normal)$/.test(style.content) &&
        style.position === "absolute" &&
        getComputedStyle(el).position !== "static" &&
        style.transform === "none";
      if (!isPlaced) return [];

      const owner = boxOf(el);
      const left = owner.left + el.clientLeft + Number.parseFloat(style.left);
      const top = owner.top + el.clientTop + Number.parseFloat(style.top);
      const extra = (sides: string[]) =>
        style.boxSizing === "border-box"
          ? 0
          : sides.reduce(
              (sum, side) =>
                sum + Number.parseFloat(style.getPropertyValue(side)),
              0,
            );
      const width =
        Number.parseFloat(style.width) +
        extra([
          "padding-left",
          "padding-right",
          "border-left-width",
          "border-right-width",
        ]);
      const height =
        Number.parseFloat(style.height) +
        extra([
          "padding-top",
          "padding-bottom",
          "border-top-width",
          "border-bottom-width",
        ]);
      const box = { left, top, right: left + width, bottom: top + height };
      return Object.values(box).every(Number.isFinite)
        ? edgeStrokes(el, box, style)
        : [];
    });

  const boxStrokes = (el: Element): Stroke[] => [
    ...edgeStrokes(el, boxOf(el), getComputedStyle(el)),
    ...pseudoStrokes(el),
  ];

  const edgeStrokes = (
    el: Element,
    { left, top, right, bottom }: Box,
    style: CSSStyleDeclaration,
  ): Stroke[] => {
    // A clip can cut the edges off, and nothing here says which are left.
    if (style.clipPath !== "none") return [];
    const width = right - left;
    const height = bottom - top;

    const isRule =
      (width <= THIN_PX && height >= LINE_LENGTH_PX) ||
      (height <= THIN_PX && width >= LINE_LENGTH_PX);
    if (isRule) {
      const painted =
        alpha(style.backgroundColor) > 0.25 ||
        [style.borderLeftWidth, style.borderTopWidth].some(
          (side) => Number.parseFloat(side) > 0,
        );
      if (!painted) return [];
      const points =
        width <= THIN_PX
          ? segment(left + width / 2, top, left + width / 2, bottom)
          : segment(left, top + height / 2, right, top + height / 2);
      return [{ el, points }];
    }

    const sides = [
      ["Top", left, top + 0.5, right, top + 0.5],
      ["Bottom", left, bottom - 0.5, right, bottom - 0.5],
      ["Left", left + 0.5, top, left + 0.5, bottom],
      ["Right", right - 0.5, top, right - 0.5, bottom],
    ] as const;
    return sides
      .filter(
        ([side]) =>
          Number.parseFloat(style[`border${side}Width`]) > 0 &&
          Number.parseFloat(style[`border${side}Width`]) <= MAX_LINE_PX &&
          style[`border${side}Style`] !== "none" &&
          alpha(style[`border${side}Color`]) > 0.25,
      )
      .map(([, x1, y1, x2, y2]) => ({ el, points: segment(x1, y1, x2, y2) }));
  };

  /** The elements under a point of the page, topmost first. */
  const stackAt = (x: number, y: number): Element[] => {
    const shift = scrollY;
    if (y - shift < 0 || y - shift >= innerHeight)
      scrollTo({ top: y - innerHeight / 2, behavior: "instant" });
    return document.elementsFromPoint(x, y - scrollY);
  };
  const isThin = (el: Element) => {
    const { width, height } = boxOf(el);
    return Math.min(width, height) <= THIN_PX;
  };
  const isOpaque = (el: Element) => {
    if (el.matches("img, video, canvas")) return true;
    const style = getComputedStyle(el);
    if (el instanceof SVGGeometryElement)
      return (
        style.fill !== "none" &&
        alpha(style.fill) * Number(style.fillOpacity) > 0.9
      );
    return el instanceof HTMLElement && alpha(style.backgroundColor) > 0.9;
  };

  /** How wide the outline is that a drawing paints behind its letters. */
  const haloOf = (el: Element) => {
    if (!(el instanceof SVGGraphicsElement)) return 0;
    const { paintOrder, stroke, strokeWidth } = getComputedStyle(el);
    if (!paintOrder.startsWith("stroke") || alpha(stroke) < 0.9) return 0;
    const matrix = el.getScreenCTM();
    const scale = matrix ? Math.hypot(matrix.a, matrix.b) : 1;
    return Number.parseFloat(strokeWidth) * scale;
  };

  /** Whether a line shows through or over the text at a point they share. */
  const crosses = (line: TextLine, stroke: Element, x: number, y: number) => {
    if (haloOf(line.el) >= MIN_HALO_PX) return false;

    const stack = stackAt(x, y);
    const textAt = stack.indexOf(line.el);
    const strokeAt = stack.indexOf(stroke);
    if (textAt < 0 || strokeAt < 0) return false;

    const between = stack.slice(textAt, strokeAt);
    return strokeAt < textAt || !between.some(isOpaque);
  };

  /** Whether an opaque part of something else lies on the text. */
  const isCovered = (line: TextLine) => {
    const { left, top, right, bottom } = line.ink;
    const middle = (top + bottom) / 2;
    return [0.03, 0.2, 0.4, 0.6, 0.8, 0.97].some((part) => {
      const stack = stackAt(left + (right - left) * part, middle);
      const textAt = stack.indexOf(line.el);
      return stack
        .slice(0, Math.max(textAt, 0))
        .some(
          (el) =>
            !related(el, line.el) &&
            !isPinned(el) &&
            !isThin(el) &&
            isOpaque(el),
        );
    });
  };

  const quote = (words: string) => `"${words.slice(0, 32)}"`;
  const say = (found: Set<string>, what: string) =>
    found.size ? [`${what}: ${[...found].slice(0, 5).join(", ")}`] : [];

  const { lines, cut } = textLines();
  const strokes = shownElements
    .filter((el) => !isPinned(el))
    .flatMap((el) => {
      if (el instanceof SVGGeometryElement) {
        const stroke = drawnStroke(el);
        return stroke ? [stroke] : [];
      }
      return el instanceof HTMLElement ? boxStrokes(el) : [];
    });

  // Hit tests must see every painted thing, also what ignores the pointer.
  const reachable = document.createElement("style");
  reachable.textContent = "* { pointer-events: auto !important; }";
  document.head.append(reachable);

  const fontSize = (el: Element) =>
    Number.parseFloat(getComputedStyle(el).fontSize);
  /** Turned text has a box taller than its line, which says nothing of gaps. */
  const isTurned = (el: Element) => {
    if (el instanceof SVGGraphicsElement && el.getScreenCTM()?.b) return true;
    for (let at: Element | null = el; at; at = at.parentElement) {
      const { rotate, transform } = getComputedStyle(at);
      if (rotate !== "none" || new DOMMatrix(transform).b) return true;
    }
    return false;
  };
  /** Whether two lines sit closer than any line spacing would set them. */
  const crowds = (a: TextLine, b: TextLine) => {
    const height = Math.min(a.box.bottom - a.box.top, b.box.bottom - b.box.top);
    return (
      overlapY(a.box, b.box) > height * MAX_SHARED_LINE &&
      Math.max(fontSize(a.el), fontSize(b.el)) < DISPLAY_TEXT_PX &&
      !isTurned(a.el) &&
      !isTurned(b.el)
    );
  };

  /** The height the drawn letters really take, which large type needs. */
  const glyphInk = (line: TextLine): Box => {
    const { fontStyle, fontWeight, fontFamily } = getComputedStyle(line.el);
    canvas.font = `${fontStyle} ${fontWeight} 100px ${fontFamily}`;
    const drawn = canvas.measureText(line.words);
    const ascent = drawn.fontBoundingBoxAscent;
    const scale =
      (line.box.bottom - line.box.top) /
      (ascent + drawn.fontBoundingBoxDescent);
    return {
      ...line.ink,
      top: line.box.top + (ascent - drawn.actualBoundingBoxAscent) * scale,
      bottom: line.box.top + (ascent + drawn.actualBoundingBoxDescent) * scale,
    };
  };

  /**
   * Whether two labels of a drawing read as one. Each is placed by its own
   * numbers, so nothing keeps them apart as a line height or a gap does.
   */
  const labelsTouch = (a: TextLine, b: TextLine) => {
    const [labelA, labelB] = [a.el.closest("text"), b.el.closest("text")];
    if (!labelA || !labelB || labelA === labelB) return false;
    if (isTurned(a.el) || isTurned(b.el)) return false;

    const [inkA, inkB] = [glyphInk(a), glyphInk(b)];
    const height = Math.min(inkA.bottom - inkA.top, inkB.bottom - inkB.top);
    const across = -overlapX(inkA, inkB);
    const down = -overlapY(inkA, inkB);
    const stacked = across < -MIN_OVERLAP_PX && down < MIN_LABEL_GAP_PX;
    const sideBySide = down < -height / 2 && across < height / 2;
    return stacked || sideBySide;
  };

  /**
   * Whether large type stands on the text above or below it. Its lines may be
   * set tight among themselves, but other text needs a gap.
   */
  const touchesDisplay = (a: TextLine, b: TextLine) => {
    const isDisplay = [a, b].some(({ el }) => fontSize(el) >= DISPLAY_TEXT_PX);
    const isOneText =
      fontSize(a.el) === fontSize(b.el) ||
      Boolean(a.el.closest("h1, h2, h3")?.contains(b.el));
    // Labels of a drawing and of a control have rules of their own.
    const hasOwnRule = [a, b].some(
      ({ el }) => el instanceof SVGElement || el.closest(CONTROL),
    );
    if (!isDisplay || isOneText || hasOwnRule) return false;
    if (isTurned(a.el) || isTurned(b.el)) return false;
    return -overlapY(glyphInk(a), glyphInk(b)) < MIN_LABEL_GAP_PX;
  };

  const covered = new Set<string>();
  const crowded = new Set<string>();
  lines.forEach((line, index) => {
    for (const other of lines.slice(index + 1)) {
      if (line.el === other.el || related(line.el, other.el)) continue;
      // The same words twice are a printed shadow.
      if (line.words === other.words) continue;

      const pair = `${quote(line.words)} and ${quote(other.words)}`;
      const sharesColumn = overlapX(line.ink, other.ink) > MIN_OVERLAP_PX;
      const sharesRow = overlapY(line.ink, other.ink) > MIN_OVERLAP_PX;
      if (sharesColumn && sharesRow) covered.add(pair);
      else if (
        (sharesColumn &&
          (crowds(line, other) || touchesDisplay(line, other))) ||
        labelsTouch(line, other)
      )
        crowded.add(pair);
    }
  });

  const hidden = new Set(
    lines.filter(isCovered).map((line) => quote(line.words)),
  );

  /** Whether a drawn upright line stands against the first or last letter. */
  const isAgainst = (line: TextLine, { el, points }: Stroke) => {
    const [first, last] = [points[0]!, points.at(-1)!];
    const isUpright =
      Math.abs(first[0] - last[0]) < 1 &&
      Math.abs(first[1] - last[1]) >= LINE_LENGTH_PX;
    if (!isUpright || el instanceof SVGElement || isTurned(line.el))
      return false;

    const { left, top, right, bottom } = line.ink;
    const beside =
      Math.min(first[1], last[1]) <= top &&
      Math.max(first[1], last[1]) >= bottom;
    const gap = Math.min(Math.abs(first[0] - left), Math.abs(first[0] - right));
    return beside && gap < MIN_GAP_PX;
  };
  const against = new Set(
    lines
      .filter((line) => strokes.some((stroke) => isAgainst(line, stroke)))
      .map((line) => quote(line.words)),
  );

  const crossed = new Set<string>();
  for (const line of lines) {
    const { left, top, right, bottom } = line.ink;
    const control = line.el.closest(CONTROL);
    const hit = strokes.some((stroke) => {
      if (stroke.el === control) return false;
      const inside = stroke.points.filter(
        ([x, y]) => x > left + 1 && x < right - 1 && y > top && y < bottom,
      );
      if (inside.length < 2) return false;
      const [first, last] = [inside[0]!, inside.at(-1)!];
      const reach = Math.hypot(last[0] - first[0], last[1] - first[1]);
      const enough = Math.min(MIN_CROSSING_PX, (bottom - top) * 0.5);
      if (reach < enough) return false;
      return [0.25, 0.5, 0.75].some((part) => {
        const [x, y] = inside[Math.floor(inside.length * part)]!;
        return crosses(line, stroke.el, x, y);
      });
    });
    if (hit) crossed.add(quote(line.words));
  }

  reachable.remove();
  scrollTo({ top: 0, behavior: "instant" });

  const spilled = new Set<string>();
  const jammed = new Set<string>();
  const pressed = new Set<string>();
  const overControl = new Set<string>();
  for (const control of shownElements.filter((el) => el.matches(CONTROL))) {
    const style = getComputedStyle(control);
    const isDrawn =
      alpha(style.backgroundColor) > 0.25 ||
      Number.parseFloat(style.borderTopWidth);
    if (!isDrawn || isPinned(control)) continue;
    const box = boxOf(control);
    const name = quote(
      control.textContent?.trim().replaceAll(/\s+/g, " ") ||
        control.getAttribute("aria-label") ||
        control.tagName.toLowerCase(),
    );

    // Text wholly inside is a prefix or a badge; a label may sit on a border.
    const own = [...((control as HTMLInputElement).labels ?? [])];
    for (const line of lines) {
      if (related(line.el, control) || own.some((el) => el.contains(line.el)))
        continue;
      const ink = glyphInk(line);
      const shared = intersection(ink, box);
      const wide = shared.right - shared.left;
      const tall = shared.bottom - shared.top;
      const isInside =
        tall >= ink.bottom - ink.top - 1 && wide >= ink.right - ink.left - 1;
      if (Math.min(wide, tall) > MIN_OVERLAP_PX && !isInside)
        overControl.add(`${quote(line.words)} and ${name}`);
    }

    // A field has its label near on purpose.
    const isAction = control.matches("button, [role=button], a");
    const stacked = lines.filter((line) => {
      const { el } = line;
      if (!isAction || related(el, control) || el.closest(CONTROL))
        return false;
      const text = fontSize(el) >= DISPLAY_TEXT_PX ? glyphInk(line) : line.box;
      const gap = Math.max(box.top - text.bottom, text.top - box.bottom);
      const isBeside = overlapX(text, box) <= MIN_OVERLAP_PX;
      return !isBeside && Math.abs(gap) < MIN_BUTTON_GAP_PX;
    });
    for (const line of stacked) pressed.add(`${quote(line.words)} and ${name}`);

    const labels = lines.filter((line) => control.contains(line.el));
    if (
      labels.some(
        ({ ink }) => ink.right > box.right + 1 || ink.left < box.left - 1,
      )
    )
      spilled.add(name);

    // A line on both sides is a cell the control fills on purpose.
    const touches = (edge: number) =>
      strokes.some(({ el, points }) => {
        if (control.contains(el) || el.matches(CONTROL)) return false;
        const flat = Math.abs(points[0]![1] - points.at(-1)![1]) < 1;
        const y = points[0]![1];
        const near = points.filter(([x]) => x > box.left && x < box.right);
        return (
          flat &&
          Math.abs(y - edge) < MIN_GAP_PX &&
          near.length * SAMPLE_PX > (box.right - box.left) / 2
        );
      });
    if (touches(box.top) !== touches(box.bottom)) jammed.add(name);
  }

  return [
    ...say(covered, "text over other text"),
    ...say(crowded, "text almost touches other text"),
    ...say(hidden, "something covers text"),
    ...say(crossed, "a line runs through text"),
    ...say(against, "text against the edge beside it, with no padding"),
    ...say(overControl, "text runs over a button or field"),
    ...say(new Set([...cut].map(quote)), "text cut off"),
    ...say(spilled, "text wider than its button"),
    ...say(jammed, "a button sits on a line with no gap"),
    ...say(pressed, "no gap between text and a button"),
  ];
}
