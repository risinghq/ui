// Runs the pipeline on one source frame. Every canvas showing a source reads
// the same frame object, so the result is cached on that object and the
// pipeline runs once per frame and setting, however many canvases draw it.

import type { SourceFrame as AsciiFrame } from "../source.ts";
import {
  extract,
  keyBackground,
  rim,
  toField,
  type Bands,
  type Field,
  type Pixels,
} from "./pipeline.ts";

/** Everything one frame produces, shared by every stage. */
export type Built = {
  /** The source scaled to the working size. */
  work: HTMLCanvasElement;
  /** The source with the background keyed out. */
  keyed: HTMLCanvasElement;
  field: Field;
  bands: Bands;
  rim: Uint8Array;
  /** One glyph per band, darkest band first. */
  glyphs: string[];
};

/** Working size of the longest side. The grid never needs more pixels. */
const WORK = 360;

const cache = new WeakMap<AsciiFrame, { key: string; built: Built }>();

/** The pipeline's result for `frame` at `cols` columns and `glyphs`. */
export function build(
  frame: AsciiFrame,
  cols: number,
  glyphs: string[],
): Built {
  const key = `${cols}|${glyphs.join("")}`;
  const hit = cache.get(frame);
  if (hit?.key === key) return hit.built;
  const built = run(frame, cols, glyphs);
  cache.set(frame, { key, built });
  return built;
}

function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function context(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas is not available");
  return ctx;
}

/** Nearest-neighbour resample of a matte to the working size. */
function resample(
  m: NonNullable<AsciiFrame["matte"]>,
  w: number,
  h: number,
  mirror: boolean,
): Float32Array {
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(m.height - 1, Math.floor((y * m.height) / h));
    for (let x = 0; x < w; x++) {
      const fx = mirror ? w - 1 - x : x;
      const sx = Math.min(m.width - 1, Math.floor((fx * m.width) / w));
      out[y * w + x] = m.data[sy * m.width + sx]!;
    }
  }
  return out;
}

function run(frame: AsciiFrame, cols: number, glyphs: string[]): Built {
  const k = WORK / Math.max(frame.width, frame.height);
  const w = Math.max(1, Math.round(frame.width * k));
  const h = Math.max(1, Math.round(frame.height * k));

  const work = canvas(w, h);
  const wctx = context(work);
  if (frame.mirror) {
    wctx.translate(w, 0);
    wctx.scale(-1, 1);
  }
  wctx.drawImage(frame.image, 0, 0, w, h);
  wctx.setTransform(1, 0, 0, 1, 0, 0);
  const image = wctx.getImageData(0, 0, w, h);
  const px: Pixels = { data: image.data, width: w, height: h };

  const alpha = frame.matte
    ? resample(frame.matte, w, h, !!frame.mirror)
    : keyBackground(px);

  const keyed = canvas(w, h);
  const cut = new ImageData(new Uint8ClampedArray(image.data), w, h);
  for (let p = 0; p < w * h; p++)
    cut.data[p * 4 + 3] = Math.round(alpha[p]! * 255);
  context(keyed).putImageData(cut, 0, 0);

  const rows = Math.max(1, Math.round((cols * h) / w));
  const field = toField(px, alpha, cols, rows);
  return {
    work,
    keyed,
    field,
    bands: extract(field, glyphs.length),
    rim: rim(field),
    glyphs,
  };
}
