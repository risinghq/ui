// The typed text layer, drawn into a 2D canvas that the shader samples.

/** Milliseconds per typed character. */
export const TYPE_MS = 70;
const HOLD_MS = 2600;

/** How many characters of a phrase show at a time, looping type and hold. */
export function typedCount(length: number, ms: number): number {
  const cycle = length * TYPE_MS + HOLD_MS;
  return Math.min(length, Math.floor((ms % cycle) / TYPE_MS));
}

/** Whether the caret shows: solid while typing, blinking while it holds. */
export function caretOn(length: number, ms: number): boolean {
  const cycle = length * TYPE_MS + HOLD_MS;
  const t = ms % cycle;
  return t < length * TYPE_MS || Math.floor(t / 500) % 2 === 0;
}

type Line = { text: string; start: number };

/** Greedy word wrap; each line keeps the index of its first character. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: Line[] = [];
  let line = "";
  let start = 0;
  let i = 0;
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push({ text: line, start });
      start = i;
      line = word;
    } else {
      line = next;
    }
    i += word.length + 1;
  }
  lines.push({ text: line, start });
  return lines;
}

/**
 * Draws the first `count` characters of the phrase in white on transparent,
 * laid out from the whole phrase so lines do not jump while it types.
 * Returns the caret position in uv, y up.
 */
export function drawText(
  canvas: HTMLCanvasElement,
  phrase: string,
  count: number,
  caret: boolean,
): [number, number] {
  const ctx = canvas.getContext("2d");
  const { width: w, height: h } = canvas;
  if (!ctx) return [0.5, 0.5];
  ctx.clearRect(0, 0, w, h);
  const size = Math.min(h * 0.085, w * 0.055);
  ctx.font = `500 ${size}px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  const lead = size * 1.25;
  const lines = wrap(ctx, phrase, w * 0.78);
  const blockW = Math.max(...lines.map((l) => ctx.measureText(l.text).width));
  const x0 = (w - blockW) / 2;
  const y0 = h / 2 - ((lines.length - 1) * lead) / 2;
  let cx = x0;
  let cy = y0;
  lines.forEach((line, row) => {
    const shown = line.text.slice(0, Math.max(0, count - line.start));
    const y = y0 + row * lead;
    ctx.fillText(shown, x0, y);
    if (count >= line.start) {
      cx = x0 + ctx.measureText(shown).width;
      cy = y;
    }
  });
  if (caret)
    ctx.fillRect(cx + size * 0.06, cy - size * 0.55, size * 0.07, size * 1.1);
  return [cx / w, 1 - cy / h];
}
