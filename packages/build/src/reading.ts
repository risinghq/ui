/** Runs in the page: names pictures the browser could not load. */
export function findBrokenImages(): string[] {
  const broken = [...document.images].filter(
    (image) =>
      image.getAttribute("src") && image.complete && image.naturalWidth === 0,
  );
  if (!broken.length) return [];

  const named = broken
    .slice(0, 4)
    .map((image) => image.getAttribute("src")!.slice(0, 80));
  return [`a picture that does not load: ${named.join(", ")}`];
}

/** Runs in the page: names text set in lines too long to read back from. */
export function findLongLines(): string[] {
  const MAX_CHARACTERS = 95;
  const MIN_LINES = 3;

  const charactersPerLine = (el: Element) => {
    // Digits that roll in place stack in lines, but hold too little to read.
    if (el.textContent!.trim().length < MAX_CHARACTERS * 2) return 0;

    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((rect) => rect.width > 1);
    const lines = new Set(rects.map((rect) => Math.round(rect.bottom / 8)));
    if (lines.size < MIN_LINES) return 0;

    const left = Math.min(...rects.map((rect) => rect.left));
    const right = Math.max(...rects.map((rect) => rect.right));
    const textWidth = rects.reduce((sum, rect) => sum + rect.width, 0);
    const characterWidth = textWidth / el.textContent!.trim().length;
    return Math.round((right - left) / characterWidth);
  };

  const long = [...document.querySelectorAll("p, li, dd, blockquote")]
    .filter(
      (el) =>
        el.checkVisibility({ visibilityProperty: true }) &&
        !el.querySelector("p, li, dd, table, pre, svg, button, script, style"),
    )
    .map((el) => ({ el, characters: charactersPerLine(el) }))
    .filter(({ characters }) => characters > MAX_CHARACTERS);
  if (!long.length) return [];

  const named = long
    .slice(0, 3)
    .map(
      ({ el, characters }) =>
        `"${el.textContent!.trim().slice(0, 32)}" (${characters} characters)`,
    );
  return [
    `lines too long to read, over ${MAX_CHARACTERS} characters: ${named.join(", ")}; narrow the text to about 70ch`,
  ];
}

/** Runs in the page: names fields whose placeholder is too faint to read. */
export function findFaintPlaceholders(): string[] {
  const MIN_CONTRAST = 4.5;
  const CLEAR = "rgba(0, 0, 0, 0)";

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;

  /** The luminance of flat colours painted over white, bottom first. */
  const luminanceOf = (layers: { color: string; opacity: number }[]) => {
    context.globalAlpha = 1;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, 1, 1);
    for (const { color, opacity } of layers) {
      context.globalAlpha = opacity;
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    }
    const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data;
    const linear = (byte: number) => {
      const part = byte / 255;
      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  };

  /** The flat colours behind a field, or none when a picture is among them. */
  const groundOf = (field: Element) => {
    const layers: { color: string; opacity: number }[] = [];
    for (let at: Element | null = field; at; at = at.parentElement) {
      const { backgroundColor, backgroundImage } = getComputedStyle(at);
      if (backgroundImage !== "none") return;
      if (backgroundColor !== CLEAR)
        layers.unshift({ color: backgroundColor, opacity: 1 });
    }
    return layers;
  };

  const contrastOf = (field: Element) => {
    const ground = groundOf(field);
    if (!ground) return Infinity;

    const { color, opacity } = getComputedStyle(field, "::placeholder");
    const behind = luminanceOf(ground);
    const ink = luminanceOf([...ground, { color, opacity: Number(opacity) }]);
    return (Math.max(behind, ink) + 0.05) / (Math.min(behind, ink) + 0.05);
  };

  const faint = [
    ...document.querySelectorAll<HTMLInputElement>(
      ":is(input, textarea)[placeholder]:placeholder-shown:enabled",
    ),
  ]
    .filter(
      (field) =>
        field.placeholder.trim() &&
        field.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        }),
    )
    .map((field) => ({ field, contrast: contrastOf(field) }))
    // Rounded as it is printed, so 4.5 never fails for being under 4.5.
    .filter(({ contrast }) => Math.round(contrast * 10) / 10 < MIN_CONTRAST);
  if (!faint.length) return [];

  const named = faint
    .slice(0, 4)
    .map(
      ({ field, contrast }) =>
        `"${field.placeholder.slice(0, 32)}" (${contrast.toFixed(1)})`,
    );
  return [`a placeholder under ${MIN_CONTRAST} contrast: ${named.join(", ")}`];
}
