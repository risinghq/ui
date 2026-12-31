/**
 * Finds what goes wrong when a drawing is only scaled to the screen: labels too
 * small to read, and letters stretched out of shape.
 *
 * Runs in the page, so it uses nothing from outside its own body.
 */
export function findScaledLabels(): string[] {
  const MIN_LABEL_PX = 11;
  const MAX_STRETCH = 1.06;

  const quoted = (labels: SVGTextElement[]) =>
    [
      ...new Set(
        labels.map((label) => `"${label.textContent!.trim().slice(0, 32)}"`),
      ),
    ]
      .slice(0, 4)
      .join(", ");

  const labels = [...document.querySelectorAll("svg text")]
    .filter((el) => el instanceof SVGTextElement)
    .filter((el) => /[\p{L}\p{N}]/u.test(el.textContent ?? ""))
    .filter((el) =>
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    );

  /** How much the screen scales a label along and across its line. */
  const scaleOf = (label: SVGTextElement) => {
    const matrix = label.getScreenCTM();
    if (!matrix) return { along: 1, across: 1 };
    return {
      along: Math.hypot(matrix.a, matrix.b),
      across: Math.hypot(matrix.c, matrix.d),
    };
  };

  const small = labels.filter((label) => {
    const parts = [label, ...label.querySelectorAll("tspan")];
    const sizes = parts.map((el) =>
      Number.parseFloat(getComputedStyle(el).fontSize),
    );
    return Math.max(...sizes) * scaleOf(label).across < MIN_LABEL_PX;
  });
  const stretched = labels.filter((label) => {
    const { along, across } = scaleOf(label);
    return Math.max(along / across, across / along) > MAX_STRETCH;
  });

  const found: string[] = [];
  if (small.length)
    found.push(
      `labels in a drawing under ${MIN_LABEL_PX} px on this screen: ${quoted(small)}; draw a version for this width`,
    );
  if (stretched.length)
    found.push(
      `letters in a drawing stretched: ${quoted(stretched)}; keep its proportions and draw a version for this width`,
    );
  return found;
}

/**
 * Runs in the page: names a main picture made of a few plain boxes and lines,
 * which says no more than its labels do. Photographs, canvases and drawings in
 * HTML are left to the eye.
 */
export function findBareDrawing(): string[] {
  const MIN_SHAPES = 12;
  const MIN_CURVES = 2;
  const MIN_CORNERS = 8;

  const area = (el: Element) => {
    const { width, height } = el.getBoundingClientRect();
    return width * height;
  };
  const pictures = [
    ...document.querySelectorAll("svg, img, canvas, video, [role=img]"),
  ].filter((el) => el.getBoundingClientRect().top < innerHeight);
  const [main] = pictures.toSorted((a, b) => area(b) - area(a));
  const drawing = main instanceof SVGSVGElement ? main : null;
  if (!drawing || drawing.querySelector("image, foreignObject, use")) return [];

  const shapes = [...drawing.querySelectorAll("*")].filter(
    (el) =>
      el instanceof SVGGeometryElement &&
      !el.closest("defs, clipPath, mask, pattern, marker"),
  );
  const isDrawn = (shape: Element) => {
    const path = shape.getAttribute("d") ?? "";
    const corners = (shape.getAttribute("points") ?? "").match(/-?[\d.]+/g);
    return (
      (path.match(/[csqta]/gi)?.length ?? 0) >= MIN_CURVES ||
      (path.match(/[lhv]/gi)?.length ?? 0) >= MIN_CORNERS ||
      (corners?.length ?? 0) / 2 >= MIN_CORNERS
    );
  };
  if (shapes.length >= MIN_SHAPES || shapes.some(isDrawn)) return [];

  return [
    `the main picture is a box with labels (plain shapes: ${shapes.length}); draw the curve, the map or the object itself`,
  ];
}
