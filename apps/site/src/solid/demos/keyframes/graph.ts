// Draws the frames of a track as a curve of value over time.

/** Values run from 0 to 100, up the height of the graph. */
export const GRAPH = { width: 320, height: 120 };

export const pointOf = (at: number, value: number) => ({
  x: at * GRAPH.width,
  y: (1 - value / 100) * GRAPH.height,
});

/** The path of one segment, from the easing that times it. */
function segment(
  from: ReturnType<typeof pointOf>,
  to: ReturnType<typeof pointOf>,
  easing: string,
) {
  if (easing.startsWith("steps")) return `H${to.x}V${to.y}`;

  const numbers = (easing.match(/-?[\d.]+/g) ?? []).map(Number);
  const along = (x: number, y: number) =>
    `${from.x + x * (to.x - from.x)} ${from.y + y * (to.y - from.y)}`;
  if (easing.startsWith("linear(")) {
    const last = numbers.length - 1;
    return numbers.map((value, i) => `L${along(i / last, value)}`).join("");
  }
  if (!easing.startsWith("cubic-bezier")) return `L${to.x} ${to.y}`;

  const [x1, y1, x2, y2] = numbers;
  return `C${along(x1!, y1!)} ${along(x2!, y2!)} ${to.x} ${to.y}`;
}

export function curveOf(frames: Keyframe[]): string {
  const points = frames.map((frame) =>
    pointOf(Number(frame.offset), Number.parseFloat(String(frame.translate))),
  );
  const start = points[0]!;
  const rest = points
    .slice(1)
    .map((to, i) => segment(points[i]!, to, String(frames[i]!.easing)));
  return `M${start.x} ${start.y}${rest.join("")}`;
}
