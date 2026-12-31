/**
 * Finds text that cannot be read on what is painted behind it. It hides the
 * letters, takes a picture of the page, and compares the colour of each line
 * with the pixels its letters stood on, so a drawing, a photo and a sibling
 * count like any other ground. The same pixels show a line that stands half on
 * one colour and half on another, and a mark drawn behind a label.
 */
import type { Page } from "playwright";

interface TextLine {
  words: string;
  /** Red, green, blue from 0 to 255, and alpha from 0 to 1. */
  colour: [number, number, number, number];
  isLarge: boolean;
  isTurned: boolean;
  /** A label of a drawing, which marks are drawn around. */
  isLabel: boolean;
  /** Its own box paints a picture behind the words, such as a marker pen. */
  isMarked: boolean;
  /** The part of the page the letters fill. */
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Hides letters alone: borders and icons that use currentColor stay. */
const HIDE_LETTERS = `
  *, *::before, *::after {
    -webkit-text-fill-color: transparent !important;
    text-decoration-color: transparent !important;
    text-shadow: none !important;
    transition: none !important;
  }
  svg text, svg text * {
    fill: transparent !important;
    stroke: transparent !important;
  }
`;

export async function findUnreadableText(page: Page): Promise<string[]> {
  const lines = await page.evaluate(readTextLines);

  const hidden = await page.addStyleTag({ content: HIDE_LETTERS });
  const picture = await page.screenshot({ fullPage: true });
  await hidden.evaluate((style) => (style as Element).remove());

  return page.evaluate(compareWithGround, {
    lines,
    picture: picture.toString("base64"),
  });
}

/** Runs in the page, so it uses nothing from this file. */
function readTextLines(): TextLine[] {
  const LARGE_TEXT_PX = 24;
  /** Letters fill the line's box less this much at its top and bottom. */
  const INK_TOP = 0.28;
  const INK_BOTTOM = 0.26;

  const canvas = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!;
  const rgba = (colour: string) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = colour;
    canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data];
  };
  const ancestors = (el: Element) => {
    const chain: Element[] = [];
    for (let at: Element | null = el; at; at = at.parentElement) chain.push(at);
    return chain;
  };

  /** Null when the letters have no single colour of their own. */
  const inkOf = (el: Element): TextLine["colour"] | null => {
    const style = getComputedStyle(el);
    const inDrawing = el instanceof SVGElement;
    const paint = inDrawing ? style.fill : style.webkitTextFillColor;
    if (/url|none/.test(paint)) return null;

    const chain = ancestors(el).map((at) => getComputedStyle(at));
    if (
      chain.some(
        (at) => at.mixBlendMode !== "normal" || at.backgroundClip === "text",
      )
    )
      return null;

    const [red, green, blue, alpha] = rgba(paint) as [
      number,
      number,
      number,
      number,
    ];
    const opacity = chain.reduce((all, at) => all * Number(at.opacity), 1);
    const own = inDrawing ? Number(style.fillOpacity) : 1;
    const strength = (alpha / 255) * opacity * own;
    return strength > 0 ? [red, green, blue, strength] : null;
  };

  /** An outline painted behind the letters is a ground of their own. */
  const hasHalo = (el: Element) => {
    const { paintOrder, stroke } = getComputedStyle(el);
    return (
      el instanceof SVGElement &&
      paintOrder.startsWith("stroke") &&
      stroke !== "none"
    );
  };
  const moves = (el: Element) =>
    ancestors(el).some(
      (at) =>
        getComputedStyle(at).position === "fixed" ||
        at.getAnimations().some(({ playState }) => playState === "running"),
    );
  const isTurned = (el: Element) =>
    (el instanceof SVGGraphicsElement && Boolean(el.getScreenCTM()?.b)) ||
    ancestors(el).some((at) => {
      const { rotate, transform } = getComputedStyle(at);
      return rotate !== "none" || new DOMMatrix(transform).b !== 0;
    });
  const sizeOf = (el: Element) => {
    const matrix = el instanceof SVGGraphicsElement ? el.getScreenCTM() : null;
    const scale = matrix ? Math.hypot(matrix.c, matrix.d) : 1;
    return Number.parseFloat(getComputedStyle(el).fontSize) * scale;
  };

  /** Text a box clips or a layer covers is not on the ground in the picture. */
  const isInSight = (el: Element, rect: DOMRect) => {
    scrollTo({ top: rect.top - innerHeight / 2, behavior: "instant" });
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2 - scrollY;
    const first = document
      .elementsFromPoint(x, y)
      .find((at) => at === el || !at.contains(el));
    return first === el || Boolean(first && el.contains(first));
  };

  const textNodes = [...document.body.querySelectorAll("*")]
    .filter(
      (el) =>
        !el.closest("script, style, option, template, noscript, defs") &&
        // A control that is off may be faint: WCAG 1.4.3 exempts it.
        !el.closest(":disabled, [aria-disabled='true']") &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    )
    .flatMap((el) =>
      [...el.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        // A lone dot is an ornament, and a lone letter a piece of type.
        .filter((node) =>
          /[\p{L}\p{N}].*[\p{L}\p{N}]/su.test(node.textContent!),
        )
        .map((node) => ({ el, node })),
    );

  // Measured before anything scrolls, so the boxes are places on the page.
  scrollTo({ top: 0, behavior: "instant" });
  const placed = textNodes.flatMap(({ el, node }) => {
    const colour = inkOf(el);
    const own = el.getBoundingClientRect();
    if (!colour || own.width <= 1 || own.height <= 1) return [];
    if (hasHalo(el) || moves(el)) return [];

    const range = document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()]
      .filter((rect) => rect.width > 2 && rect.height > 2)
      .map((rect) => ({ el, node, rect, colour }));
  });

  // Hit tests must see every painted thing, also what ignores the pointer.
  const reachable = document.createElement("style");
  reachable.textContent = "* { pointer-events: auto !important; }";
  document.head.append(reachable);
  const inSight = placed.filter(({ el, rect }) => isInSight(el, rect));
  reachable.remove();
  scrollTo({ top: 0, behavior: "instant" });

  return inSight.map(({ el, node, rect, colour }) => ({
    words: node.textContent!.trim().replaceAll(/\s+/g, " "),
    colour,
    isLarge: sizeOf(el) >= LARGE_TEXT_PX,
    isTurned: isTurned(el),
    isLabel: el instanceof SVGElement,
    isMarked: getComputedStyle(el).backgroundImage !== "none",
    left: rect.left,
    top: rect.top + rect.height * INK_TOP,
    width: rect.width,
    height: rect.height * (1 - INK_TOP - INK_BOTTOM),
  }));
}

/** Runs in the page, so it uses nothing from this file. */
async function compareWithGround({
  lines,
  picture,
}: {
  lines: TextLine[];
  picture: string;
}): Promise<string[]> {
  const MIN_CONTRAST = 4.5;
  const MIN_LARGE_CONTRAST = 3;
  /** Under this, letters that cross onto another colour are lost there. */
  const LOST_CONTRAST = 3;
  /** A rule or a tick never fills a cell, so only an area counts as lost. */
  const CELL_PX = 4;
  const MIN_LOST_WIDTH_PX = 5;
  /** How far one channel moves within a flat colour, and between two. */
  const SAME_COLOUR = 10;
  const OTHER_COLOUR = 24;
  /** A sharp edge changes colour within this, and a gradient does not. */
  const MAX_EDGE_PX = 3;
  /** Of a row or column, the part that must share its colour. */
  const FLAT_PART = 0.9;
  const MARK_COLOUR = 60;
  const MIN_MARK_AREA_PX = 12;

  const bytes = Uint8Array.from(atob(picture), (char) => char.charCodeAt(0));
  const image = await createImageBitmap(new Blob([bytes]));
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0);

  const luminance = (colour: number[]) => {
    const [red, green, blue] = colour
      .map((channel) => channel / 255)
      .map((channel) =>
        channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4,
      );
    return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
  };
  const contrast = ([red, green, blue, alpha]: number[], ground: number[]) => {
    const seen = [red!, green!, blue!].map(
      (channel, index) => channel * alpha! + ground[index]! * (1 - alpha!),
    );
    const [ink, back] = [luminance(seen), luminance(ground)];
    return (Math.max(ink, back) + 0.05) / (Math.min(ink, back) + 0.05);
  };
  const median = (values: number[]) =>
    values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]!;

  /** The contrast of the letters with each cell of the ground under them. */
  const cellsUnder = (line: TextLine) => {
    const left = Math.max(Math.round(line.left), 0);
    const top = Math.max(Math.round(line.top), 0);
    const columns = Math.floor(
      (Math.min(line.left + line.width, image.width) - left) / CELL_PX,
    );
    const rows = Math.floor(
      (Math.min(line.top + line.height, image.height) - top) / CELL_PX,
    );
    if (columns < 1 || rows < 1) return [];

    const width = columns * CELL_PX;
    const { data } = context.getImageData(left, top, width, rows * CELL_PX);
    return Array.from({ length: columns * rows }, (_, cell) => {
      const x = (cell % columns) * CELL_PX;
      const y = Math.floor(cell / columns) * CELL_PX;
      const pixels = Array.from({ length: CELL_PX ** 2 }, (_pixel, pixel) => {
        const across = x + (pixel % CELL_PX);
        const down = y + Math.floor(pixel / CELL_PX);
        const at = (down * width + across) * 4;
        return contrast(line.colour, [...data.slice(at, at + 3)]);
      });
      return median(pixels);
    });
  };

  const pixelsUnder = (line: TextLine) => {
    const left = Math.max(Math.round(line.left), 0);
    const top = Math.max(Math.round(line.top), 0);
    const width = Math.floor(
      Math.min(line.left + line.width, image.width) - left,
    );
    const height = Math.floor(
      Math.min(line.top + line.height, image.height) - top,
    );
    if (width < 1 || height < 1) return [];

    const { data } = context.getImageData(left, top, width, height);
    return Array.from({ length: height }, (_, y) =>
      Array.from({ length: width }, (_pixel, x) => {
        const at = (y * width + x) * 4;
        return [...data.slice(at, at + 3)];
      }),
    );
  };
  const distance = (a: number[], b: number[]) =>
    Math.max(...a.map((channel, index) => Math.abs(channel - b[index]!)));
  const middleColour = (pixels: number[][]) =>
    [0, 1, 2].map((channel) => median(pixels.map((pixel) => pixel[channel]!)));

  /** Whether strips of pixels go from one flat colour to another at an edge. */
  const changesColour = (strips: number[][][]) => {
    const colours = strips.map((strip) => {
      const colour = middleColour(strip);
      const same = strip.filter(
        (pixel) => distance(pixel, colour) <= SAME_COLOUR,
      );
      return same.length >= strip.length * FLAT_PART ? colour : null;
    });
    const [first, last] = [colours[0], colours.at(-1)];
    if (!first || !last || distance(first, last) < OTHER_COLOUR) return false;

    const isNot = (wanted: number[]) => (colour: number[] | null) =>
      !colour || distance(colour, wanted) > SAME_COLOUR;
    const firstEnds = colours.findIndex(isNot(first));
    const lastStarts = colours.findLastIndex(isNot(last)) + 1;
    return lastStarts - firstEnds <= MAX_EDGE_PX;
  };
  const straddles = (rows: number[][][]) =>
    changesColour(rows) ||
    changesColour(rows[0]!.map((_, x) => rows.map((row) => row[x]!)));

  const hasMarkBehind = (rows: number[][][]) => {
    const pixels = rows.flat();
    const ground = middleColour(pixels);
    const marks = pixels.filter(
      (pixel) => distance(pixel, ground) > MARK_COLOUR,
    );
    return marks.length >= MIN_MARK_AREA_PX;
  };

  const split = new Set<string>();
  const marked = new Set<string>();
  const faint = new Set<string>();
  const lost = new Set<string>();
  for (const line of lines) {
    const cells = cellsUnder(line);
    if (!cells.length) continue;

    const words = `"${line.words.slice(0, 32)}"`;
    const wanted = line.isLarge ? MIN_LARGE_CONTRAST : MIN_CONTRAST;
    if (median(cells) < wanted) {
      faint.add(words);
      continue;
    }

    // The box of turned text reaches past its letters.
    const lostArea =
      cells.filter((cell) => cell < LOST_CONTRAST).length * CELL_PX ** 2;
    if (line.isTurned) continue;
    if (lostArea >= line.height * MIN_LOST_WIDTH_PX) {
      lost.add(words);
      continue;
    }

    const rows = pixelsUnder(line);
    if (!rows.length || line.isMarked) continue;
    if (straddles(rows)) split.add(words);
    else if (line.isLabel && hasMarkBehind(rows)) marked.add(words);
  }

  const say = (found: Set<string>, what: string) =>
    found.size ? [`${what}: ${[...found].slice(0, 5).join(", ")}`] : [];
  return [
    ...say(faint, "contrast too low"),
    ...say(
      lost,
      "text runs onto a colour it cannot be read on; move it clear of the edge",
    ),
    ...say(
      split,
      "the edge between two colours cuts through text; put the line on one of them",
    ),
    ...say(marked, "a drawn mark runs into a label"),
  ];
}
