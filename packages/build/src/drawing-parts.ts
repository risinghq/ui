/**
 * Finds parts of a drawing that look unfinished: a shape cut off at a side
 * nobody can see, and a line from a label that points at nothing.
 *
 * Runs in the page, so it uses nothing from outside its own body.
 */
export function findUnfinishedParts(): string[] {
  const MIN_DRAWING_PX = 120;
  const MIN_CUT_PX = 6;
  /** Points tested along a side, and how many of them make it visible. */
  const SIDE_POINTS = 20;
  const MIN_SEEN_POINTS = 18;
  const SIDE_INSET_PX = 3;
  /** A shape this much of the drawing is its ground, not a part of it. */
  const GROUND_SHARE = 0.9;
  const MAX_LEADER_PX = 3;
  const MIN_LEADER_LENGTH_PX = 8;
  const LABEL_REACH_PX = 14;
  const POINT_REACH_PX = 8;

  type Side = "left" | "right";
  type Point = [number, number];

  const boxOf = (el: Element) => el.getBoundingClientRect();
  const areaOf = (el: Element) => boxOf(el).width * boxOf(el).height;
  const isShown = (el: Element) =>
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const quote = (el: Element) =>
    `"${el.textContent!.trim().replaceAll(/\s+/g, " ").slice(0, 32)}"`;
  const nameOf = (drawing: Element) =>
    (
      drawing.getAttribute("aria-label") ||
      drawing.getAttribute("class") ||
      "a drawing"
    ).slice(0, 48);

  const isClear = (colour: string) =>
    colour === "none" ||
    colour === "transparent" ||
    /[,/]\s*0(\.[01]\d*)?\)$/.test(colour);
  const hasFill = (el: Element) => {
    const { fill, fillOpacity } = getComputedStyle(el);
    return !isClear(fill) && Number(fillOpacity) > 0.2;
  };
  const hasStroke = (el: Element) => {
    const { stroke, strokeOpacity, strokeWidth } = getComputedStyle(el);
    return (
      !isClear(stroke) &&
      Number(strokeOpacity) > 0.2 &&
      Number.parseFloat(strokeWidth) > 0
    );
  };

  const drawings = [...document.querySelectorAll("svg")].filter((svg) => {
    const { width, height } = boxOf(svg);
    return (
      !svg.parentElement?.closest("svg") &&
      isShown(svg) &&
      Math.min(width, height) >= MIN_DRAWING_PX
    );
  });
  const shapesOf = (drawing: Element) =>
    [...drawing.querySelectorAll("*")].filter(
      (el): el is SVGGeometryElement =>
        el instanceof SVGGeometryElement &&
        !el.closest("defs, clipPath, mask, pattern, marker, symbol") &&
        isShown(el) &&
        (hasFill(el) || hasStroke(el)),
    );

  /** The elements under a point of the page, topmost first. */
  const stackAt = ([x, y]: Point): Element[] => {
    if (y - scrollY < 0 || y - scrollY >= innerHeight)
      scrollTo({ top: y - innerHeight / 2, behavior: "instant" });
    return document.elementsFromPoint(x, y - scrollY);
  };

  /** The page's own colour or picture at a point, without any drawn shape. */
  const groundAt = (point: Point) => {
    for (const el of stackAt(point)) {
      if (!(el instanceof HTMLElement || el instanceof SVGSVGElement)) continue;
      const { backgroundColor, backgroundImage } = getComputedStyle(el);
      if (!isClear(backgroundColor) || backgroundImage !== "none")
        return backgroundColor + backgroundImage;
    }
    return "";
  };

  /**
   * Whether the reader sees where the drawing ends on this side, so a cut there
   * is a crop: a border runs there, the drawing is painted all along it, or the
   * page changes colour.
   */
  const isSeenSide = (drawing: Element, side: Side) => {
    const hasBorder = [drawing, drawing.parentElement!].some(
      (el) =>
        Number.parseFloat(
          getComputedStyle(el).getPropertyValue(`border-${side}-width`),
        ) > 0,
    );
    if (hasBorder) return true;

    const box = boxOf(drawing);
    const top = box.top + scrollY;
    const inward = side === "left" ? SIDE_INSET_PX : -SIDE_INSET_PX;
    const heights = Array.from(
      { length: SIDE_POINTS },
      (_, step) => top + (box.height * (step + 0.5)) / SIDE_POINTS,
    );
    const isPainted = (y: number) =>
      stackAt([box[side] + inward, y]).some(
        (el) =>
          el instanceof SVGGeometryElement &&
          drawing.contains(el) &&
          hasFill(el),
      );
    const changesColour = (y: number) =>
      groundAt([box[side] + inward, y]) !== groundAt([box[side] - inward, y]);
    return [isPainted, changesColour].some(
      (isSeen) => heights.filter(isSeen).length >= MIN_SEEN_POINTS,
    );
  };

  /** Top and bottom are left out: a section ends there, which reads as a crop. */
  const cutSides = (drawing: SVGSVGElement, shapes: Element[]): Side[] => {
    if (getComputedStyle(drawing).overflowX === "visible") return [];

    const frame = boxOf(drawing);
    const parts = shapes
      .filter((el) => !el.closest("[clip-path], [mask]"))
      .map(boxOf)
      .filter(
        (part) =>
          part.right > frame.left + MIN_CUT_PX &&
          part.left < frame.right - MIN_CUT_PX &&
          part.bottom > frame.top + MIN_CUT_PX &&
          part.top < frame.bottom - MIN_CUT_PX,
      );
    const screenRight = document.documentElement.clientWidth;
    const isCut: Record<Side, boolean> = {
      left:
        frame.left > 2 &&
        parts.some((part) => frame.left - part.left > MIN_CUT_PX),
      right:
        frame.right < screenRight - 2 &&
        parts.some((part) => part.right - frame.right > MIN_CUT_PX),
    };
    return (["left", "right"] as const).filter(
      (side) => isCut[side] && !isSeenSide(drawing, side),
    );
  };

  /** Labels in sight. A number with its unit is the scale of a chart. */
  const labelsOf = (drawing: Element) =>
    [...drawing.querySelectorAll("text")].filter((el) => {
      const words = el.textContent!.trim();
      const { left, right } = boxOf(el);
      return (
        isShown(el) &&
        right > 0 &&
        left < innerWidth &&
        /\p{L}/u.test(words) &&
        !/^[\d.,:+\u2212-]+\s*\S{0,3}$/.test(words)
      );
    });

  /** Both ends of a thin straight line on the page, or null for other shapes. */
  const endsOf = (el: SVGGeometryElement): [Point, Point] | null => {
    const matrix = el.getScreenCTM();
    if (!matrix || !hasStroke(el)) return null;
    const scale = Math.hypot(matrix.a, matrix.b);
    if (
      Number.parseFloat(getComputedStyle(el).strokeWidth) * scale >
      MAX_LEADER_PX
    )
      return null;

    const length = el.getTotalLength();
    const [from, to] = [0, length].map((at) =>
      el.getPointAtLength(at).matrixTransform(matrix),
    ) as [DOMPoint, DOMPoint];
    const reach = Math.hypot(to.x - from.x, to.y - from.y);
    const isStraight = reach > length * scale * 0.99;
    if (!isStraight || reach < MIN_LEADER_LENGTH_PX) return null;
    return [
      [from.x, from.y + scrollY],
      [to.x, to.y + scrollY],
    ];
  };

  const isNear = ([x, y]: Point, label: Element) => {
    const { left, right, top, bottom } = boxOf(label);
    const across = Math.max(left - x, x - right, 0);
    const down = Math.max(top + scrollY - y, y - bottom - scrollY, 0);
    return Math.hypot(across, down) <= LABEL_REACH_PX;
  };

  /** Whether any other part of the drawing lies at this point. */
  const touchesPart = ([x, y]: Point, line: Element, drawing: Element) => {
    const ring = [0, 1, 2, 3, 4, 5, 6, 7].map((step): Point => {
      const angle = (step * Math.PI) / 4;
      return [
        x + Math.cos(angle) * POINT_REACH_PX,
        y + Math.sin(angle) * POINT_REACH_PX,
      ];
    });
    return [[x, y] as Point, ...ring].some((point) =>
      stackAt(point).some(
        (el) =>
          el !== line &&
          el instanceof SVGGeometryElement &&
          drawing.contains(el) &&
          areaOf(el) < areaOf(drawing) * GROUND_SHARE,
      ),
    );
  };

  const looseLabels = (drawing: Element, shapes: SVGGeometryElement[]) => {
    const labels = labelsOf(drawing);
    const lines = shapes.flatMap((el) => {
      const ends = endsOf(el);
      return ends ? [{ el, ends }] : [];
    });
    /** Grid lines, ticks and the keys of a legend start and end in line. */
    const isInRow = ({ el, ends }: (typeof lines)[number]) =>
      lines.some(
        (other) =>
          other.el !== el &&
          [0, 1].some(
            (axis) =>
              Math.abs(other.ends[0][axis]! - ends[0][axis]!) < 1 &&
              Math.abs(other.ends[1][axis]! - ends[1][axis]!) < 1,
          ),
      );

    return lines
      .filter((line) => !isInRow(line))
      .flatMap(({ el, ends }) => {
        const [first, last] = ends;
        const label = labels.find(
          (text) => isNear(first, text) !== isNear(last, text),
        );
        if (!label) return [];

        const far = isNear(first, label) ? last : first;
        const joinsLabels = labels.some((text) => isNear(far, text));
        return joinsLabels || touchesPart(far, el, drawing) ? [] : [label];
      });
  };

  // Hit tests must see every part, also what ignores the pointer, and the
  // inside of a shape that is only an outline.
  const reachable = document.createElement("style");
  reachable.textContent = `
    * { pointer-events: auto !important; }
    svg * { pointer-events: all !important; }`;
  document.head.append(reachable);

  const found = drawings.flatMap((drawing) => {
    const shapes = shapesOf(drawing);
    const cut = cutSides(drawing, shapes);
    const loose = [...new Set(looseLabels(drawing, shapes).map(quote))];

    const defects: string[] = [];
    if (cut.length)
      defects.push(
        `a drawing cut off at an edge nobody can see (${nameOf(drawing)}: ${cut.join(", ")}); keep every shape inside its viewBox, or run it to the edge of the screen`,
      );
    if (loose.length)
      defects.push(
        `a line from a label that points at nothing: ${loose.slice(0, 4).join(", ")}; end it on the part it names`,
      );
    return defects;
  });

  reachable.remove();
  scrollTo({ top: 0, behavior: "instant" });
  return found;
}
