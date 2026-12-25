import { GRAPH, curveOf } from "./graph.ts";

/** Room above and below for a curve that passes its ends. */
const MARGIN = 20;

/** One CSS easing drawn as progress over time, between its two ends. */
export function EaseGraph(props: { easing: string }) {
  const path = () =>
    curveOf([
      { offset: 0, translate: "0%", easing: props.easing },
      { offset: 1, translate: "100%" },
    ]);

  return (
    <svg
      viewBox={`-2 ${-MARGIN} ${GRAPH.width + 4} ${GRAPH.height + 2 * MARGIN}`}
      width="100%"
      role="img"
      aria-label="Progress over time"
      fill="none"
      stroke-width="2"
    >
      <path
        d={`M0 0H${GRAPH.width}M0 ${GRAPH.height}H${GRAPH.width}`}
        style={{ stroke: "var(--border)" }}
        stroke-width="1"
      />
      <path
        d={path()}
        style={{ stroke: "var(--accent-fill)" }}
        stroke-linejoin="round"
      />
    </svg>
  );
}
