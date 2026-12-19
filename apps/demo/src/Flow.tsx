import { For } from "solid-js";

const WIDTH = 1200;
const HEIGHT = 440;
const LINES = 22;
const CREST = 640;

/** One streamline: level upstream, then over the crest into a rough pool. */
function streamline(i: number): string {
  const depth = i / (LINES - 1);
  const points: string[] = [];
  for (let x = 0; x <= WIDTH; x += 8) {
    const fall = 1 / (1 + Math.exp((CREST + 40 - x) / (26 + 22 * depth)));
    const level = 90 + depth * 190;
    const pool = 258 + depth * 140;
    const rough =
      fall *
      Math.exp((CREST - x) / 520) *
      (1 - depth * 0.55) *
      (16 * Math.sin(x / 31 + i * 0.55) + 8 * Math.sin(x / 13 - i * 0.8));
    const swell = (1 - fall) * 3 * Math.sin(x / 95 + i * 0.3);
    const y = level + (pool - level) * fall + rough + swell;
    points.push(`${x} ${y.toFixed(1)}`);
  }
  return `M${points.join("L")}`;
}

const LINE_PATHS = Array.from({ length: LINES }, (_, i) => streamline(i));
const STAFF = Array.from({ length: 19 }, (_, i) => {
  const y = 50 + i * 18;
  return `M${CREST - 150} ${y}h${i % 5 === 0 ? 26 : 12}`;
}).join("");

/** Water passing a gauge and falling over a weir. */
export function Flow() {
  return (
    <svg
      class="flow"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Streamlines run level past a gauge, then fall over a weir"
    >
      <For each={LINE_PATHS}>
        {(d, i) => <path d={d} class={i() === 0 ? "flow-crest" : undefined} />}
      </For>
      <path class="flow-staff" d={`M${CREST - 150} 50v324${STAFF}`} />
    </svg>
  );
}
