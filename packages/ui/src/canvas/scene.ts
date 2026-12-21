export type CanvasShapeType =
  | "rect"
  | "ellipse"
  | "diamond"
  | "line"
  | "arrow"
  | "draw"
  | "text";

/** A point inside a shape's box, from its top left corner. */
export type CanvasPoint = [x: number, y: number];

export type CanvasShape = {
  id: string;
  type: CanvasShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  /** The path of a line, an arrow or a drawing, inside the box. */
  points?: CanvasPoint[];
  text?: string;
  /** A name from the canvas palette. The theme gives each name its colour. */
  color?: string;
  filled?: boolean;
};

export type CanvasScene = { shapes: CanvasShape[] };

export type CanvasBox = { x: number; y: number; width: number; height: number };

export const PATH_TYPES: readonly CanvasShapeType[] = ["line", "arrow", "draw"];
export const isPath = (type: CanvasShapeType) => PATH_TYPES.includes(type);
export const isClosed = (type: CanvasShapeType) =>
  type === "rect" || type === "ellipse" || type === "diamond";

export const TEXT_SIZE = 20;
const LINE_HEIGHT = 1.25;
/** An average glyph is this wide for each unit of font size. */
const GLYPH = 0.6;
const HEAD = 14;

export function freeId(taken: Iterable<string>, prefix = "shape"): string {
  const used = new Set(taken);
  let n = used.size + 1;
  while (used.has(`${prefix}-${n}`)) n++;
  return `${prefix}-${n}`;
}

export function boundsOf(boxes: CanvasBox[]): CanvasBox | null {
  if (boxes.length === 0) return null;
  const left = Math.min(...boxes.map((b) => b.x));
  const top = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.width));
  const bottom = Math.max(...boxes.map((b) => b.y + b.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** Points in canvas units, as one shape whose box holds them all. */
export function fromPoints(
  points: CanvasPoint[],
): CanvasBox & { points: CanvasPoint[] } {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return {
    x,
    y,
    width: Math.max(...xs) - x,
    height: Math.max(...ys) - y,
    points: points.map(([px, py]) => [px - x, py - y]),
  };
}

/** Keeps the angle from `from` to `to` on a multiple of 45 degrees. */
export function snapAngle(from: CanvasPoint, to: CanvasPoint): CanvasPoint {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const step = Math.PI / 4;
  const angle = Math.round(Math.atan2(dy, dx) / step) * step;
  const length = Math.hypot(dx, dy);
  return [
    from[0] + Math.round(Math.cos(angle) * length),
    from[1] + Math.round(Math.sin(angle) * length),
  ];
}

/** A shape's points stretched to a box, as a resize drags it. */
function scaled(shape: CanvasShape, box: CanvasBox): CanvasPoint[] {
  const sx = shape.width ? box.width / shape.width : 1;
  const sy = shape.height ? box.height / shape.height : 1;
  return (shape.points ?? []).map(([x, y]) => [x * sx, y * sy]);
}

/** The shape drawn into a new box, its points stretched with it. */
export function resized(shape: CanvasShape, box: CanvasBox): CanvasShape {
  const next = { ...shape, ...box };
  if (shape.points)
    next.points = scaled(shape, box).map(([x, y]) => [round(x), round(y)]);
  return next;
}

const round = (n: number) => Math.round(n * 100) / 100;
const pair = ([x, y]: CanvasPoint) => `${round(x)},${round(y)}`;

/** A pen stroke through the midpoints of its samples, so it reads as one hand. */
function smooth(points: CanvasPoint[]): string {
  if (points.length < 3) return `M${points.map(pair).join("L")}`;
  let d = `M${pair(points[0]!)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!;
    const [nx, ny] = points[i + 1]!;
    d += `Q${pair([x, y])} ${pair([(x + nx) / 2, (y + ny) / 2])}`;
  }
  return `${d}L${pair(points.at(-1)!)}`;
}

function head(points: CanvasPoint[]): string {
  const [tx, ty] = points.at(-1)!;
  const [fx, fy] = points.at(-2) ?? [tx - 1, ty];
  const angle = Math.atan2(ty - fy, tx - fx);
  const side = (turn: number): CanvasPoint => [
    tx - HEAD * Math.cos(angle + turn),
    ty - HEAD * Math.sin(angle + turn),
  ];
  return `M${pair(side(0.45))}L${pair([tx, ty])}L${pair(side(-0.45))}`;
}

/** The SVG path of a shape drawn into `box`, from the box's top left corner. */
export function shapePath(shape: CanvasShape, box: CanvasBox = shape): string {
  const w = round(box.width);
  const h = round(box.height);
  switch (shape.type) {
    case "rect": {
      const r = round(Math.min(8, w / 4, h / 4));
      return (
        `M${r},0H${w - r}Q${w},0 ${w},${r}V${h - r}Q${w},${h} ${w - r},${h}` +
        `H${r}Q0,${h} 0,${h - r}V${r}Q0,0 ${r},0Z`
      );
    }
    case "ellipse": {
      const rx = w / 2;
      const ry = h / 2;
      return `M0,${ry}A${rx},${ry} 0 1 0 ${w},${ry}A${rx},${ry} 0 1 0 0,${ry}Z`;
    }
    case "diamond":
      return `M${w / 2},0L${w},${h / 2}L${w / 2},${h}L0,${h / 2}Z`;
    case "draw":
      return smooth(scaled(shape, box));
    case "line":
    case "arrow": {
      const points = scaled(shape, box);
      if (points.length < 2) return "";
      const line = `M${points.map(pair).join("L")}`;
      return shape.type === "arrow" ? `${line}${head(points)}` : line;
    }
    case "text":
      return "";
  }
}

export const linesOf = (text = "") => text.split("\n");

/** The font size that fills a text shape's box with its lines. */
export const fontSize = (shape: CanvasShape, box: CanvasBox = shape) =>
  box.height / Math.max(1, linesOf(shape.text).length) / LINE_HEIGHT;

/** The box text takes at a font size, from its longest line. */
export function textBox(text: string, size = TEXT_SIZE) {
  const lines = linesOf(text);
  const longest = Math.max(1, ...lines.map((line) => line.length));
  return {
    width: Math.ceil(longest * size * GLYPH),
    height: Math.ceil(lines.length * size * LINE_HEIGHT),
  };
}

export const lineHeight = (size: number) => size * LINE_HEIGHT;

/** The shapes moved by an offset, as new copies with free ids. */
export function duplicate(
  scene: CanvasScene,
  ids: string[],
  offset = 16,
): { scene: CanvasScene; ids: string[] } {
  const taken = scene.shapes.map((shape) => shape.id);
  const copies = scene.shapes
    .filter((shape) => ids.includes(shape.id))
    .map((shape) => {
      const id = freeId(taken);
      taken.push(id);
      return { ...shape, id, x: shape.x + offset, y: shape.y + offset };
    });
  return {
    scene: { ...scene, shapes: [...scene.shapes, ...copies] },
    ids: copies.map((shape) => shape.id),
  };
}

/** Puts the shapes in front of the rest, or behind them, keeping their order. */
export function restack(
  scene: CanvasScene,
  ids: string[],
  to: "front" | "back",
): CanvasScene {
  const picked = scene.shapes.filter((shape) => ids.includes(shape.id));
  const rest = scene.shapes.filter((shape) => !ids.includes(shape.id));
  return {
    ...scene,
    shapes: to === "front" ? [...rest, ...picked] : [...picked, ...rest],
  };
}
