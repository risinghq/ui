// What is printed on the card and woven into the strap, drawn on 2D canvases.

export type Design = {
  name: string;
  event: string;
  artwork: string;
  image?: ImageBitmap;
  card: string;
  print: string;
};

type Ink = CanvasRenderingContext2D;
type Draw = (ink: Ink, size: number, random: () => number) => void;

const font = '"Geist Variable", Arial, sans-serif';
const width = 1024;
const margin = 72;
const artTop = 250;
const artSize = width - 2 * margin;

export const sheetSize = { width, height: 1440 };
export const bandSize = { width: 1024, height: 128 };

export function canvasOf(size: { width: number; height: number }) {
  return Object.assign(document.createElement("canvas"), size);
}

/** The same name always draws the same artwork. */
function seeded(text: string) {
  let state = 2166136261;
  for (const letter of text)
    state = Math.imul(state ^ letter.codePointAt(0)!, 16777619);
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Quarter discs, each turned one of four ways. */
const petals: Draw = (ink, size, random) => {
  const cells = 5;
  const cell = size / cells;
  for (let i = 0; i < cells * cells; i++) {
    const turn = Math.floor(random() * 4);
    if (random() < 0.12) continue;
    ink.save();
    ink.translate(
      ((i % cells) + 0.5) * cell,
      (Math.floor(i / cells) + 0.5) * cell,
    );
    ink.rotate((turn * Math.PI) / 2);
    ink.beginPath();
    ink.moveTo(-cell / 2, -cell / 2);
    ink.arc(-cell / 2, -cell / 2, cell, 0, Math.PI / 2);
    ink.fill();
    ink.restore();
  }
};

/** Rings around two centres, cut into one another. */
const ripples: Draw = (ink, size, random) => {
  const split = size * (0.35 + random() * 0.3);
  const ring = size / 17;
  ink.lineWidth = ring / 2;
  for (const [left, right] of [
    [0, split],
    [split, size],
  ] as const) {
    const y = size * random();
    ink.save();
    ink.beginPath();
    ink.rect(left, 0, right - left, size);
    ink.clip();
    for (let radius = ring / 2; radius < size * 1.5; radius += ring) {
      ink.beginPath();
      ink.arc(split, y, radius, 0, Math.PI * 2);
      ink.stroke();
    }
    ink.restore();
  }
};

/** A halftone of a light that falls from one side. */
const halftone: Draw = (ink, size, random) => {
  const cells = 16;
  const cell = size / cells;
  const [x, y] = [random() * cells, random() * cells];
  for (let i = 0; i < cells * cells; i++) {
    const [column, row] = [i % cells, Math.floor(i / cells)];
    const distance = Math.hypot(column - x, row - y) / cells;
    ink.beginPath();
    ink.arc(
      (column + 0.5) * cell,
      (row + 0.5) * cell,
      cell * Math.max(0.07, 0.52 - distance * 0.45),
      0,
      Math.PI * 2,
    );
    ink.fill();
  }
};

const artworks: Record<string, Draw> = { petals, ripples, halftone };

function cover(ink: Ink, image: ImageBitmap, size: number) {
  const scale = size / Math.min(image.width, image.height);
  const [w, h] = [image.width * scale, image.height * scale];
  ink.drawImage(image, (size - w) / 2, (size - h) / 2, w, h);
}

/** The largest size, up to the given one, at which every line fits the card. */
function fit(ink: Ink, lines: string[], size: number, weight: number) {
  ink.font = `${weight} ${size}px ${font}`;
  const widest = Math.max(...lines.map((line) => ink.measureText(line).width));
  const fitted = Math.min(size, (size * artSize) / Math.max(1, widest));
  ink.font = `${weight} ${fitted}px ${font}`;
  return fitted;
}

/** The first name stands alone, and the rest shares the second line. */
function nameLines(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/) as [string, ...string[]];
  return rest.length ? [first, rest.join(" ")] : [first];
}

export function printCard(sheet: HTMLCanvasElement, design: Design) {
  const ink = sheet.getContext("2d")!;
  ink.fillStyle = design.card;
  ink.fillRect(0, 0, sheet.width, sheet.height);
  ink.fillStyle = ink.strokeStyle = design.print;

  ink.textBaseline = "alphabetic";
  ink.letterSpacing = "-1px";
  fit(ink, [design.event], 58, 560);
  ink.fillText(design.event, margin, artTop - 44);

  ink.save();
  ink.translate(margin, artTop);
  ink.beginPath();
  ink.rect(0, 0, artSize, artSize);
  ink.clip();
  if (design.image) cover(ink, design.image, artSize);
  else artworks[design.artwork]!(ink, artSize, seeded(design.name));
  ink.restore();

  const lines = nameLines(design.name);
  ink.letterSpacing = "-5px";
  const size = fit(ink, lines, 108, 620);
  const bottom = sheet.height - margin;
  lines.forEach((line, i) =>
    ink.fillText(line, margin - 4, bottom - (lines.length - 1 - i) * size),
  );
}

/** One repeat of the strap, in the card's colours the other way round. */
export function printBand(strip: HTMLCanvasElement, design: Design) {
  const { width: length, height } = strip;
  const ink = strip.getContext("2d")!;
  ink.fillStyle = design.print;
  ink.fillRect(0, 0, length, height);

  ink.fillStyle = design.card;
  ink.textBaseline = "middle";
  ink.font = `600 58px ${font}`;
  ink.fillText(design.event, 40, height / 2 + 3, length - 160);
  ink.beginPath();
  ink.arc(length - 50, height / 2, 15, 0, Math.PI * 2);
  ink.fill();
}
