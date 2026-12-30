import {
  keyframes,
  playKeyframes,
  type Interpolation,
  type Track,
} from "@risinghq/ui/keyframes";
import { Button } from "@risinghq/ui/solid/button";
import { Select } from "@risinghq/ui/solid/select";
import { For, createSignal } from "solid-js";

import { GRAPH, curveOf, pointOf } from "./graph.ts";

const moments = [
  { at: 0, value: 0 },
  { at: 0.3, value: 60 },
  { at: 0.65, value: 100 },
  { at: 1, value: 25 },
];

const presets = [
  { value: "linear", label: "Linear" },
  { value: "easy-ease", label: "Easy ease" },
  { value: "easy-ease-in", label: "Easy ease in" },
  { value: "easy-ease-out", label: "Easy ease out" },
  { value: "auto-bezier", label: "Auto bezier" },
  { value: "overshoot", label: "Overshoot" },
  { value: "anticipate", label: "Anticipate" },
  { value: "hold", label: "Hold" },
];

const trackOf = (eases: Interpolation[]): Track => ({
  property: "translate",
  keys: moments.map((moment, i) => ({ ...moment, ease: eases[i] })),
  format: (value) => `${value}%`,
});

const playhead: Track = {
  property: "translate",
  keys: [
    { at: 0, value: 0 },
    { at: 1, value: GRAPH.width },
  ],
  format: (x) => `${x}px`,
};

export default function Basic() {
  let mover!: HTMLDivElement;
  let line!: SVGLineElement;
  const [eases, setEases] = createSignal<Interpolation[]>([
    "easy-ease",
    "auto-bezier",
    "easy-ease",
    "easy-ease",
  ]);

  const play = (chosen: Interpolation[]) => {
    const options = { duration: 2000, fill: "both" } as const;
    playKeyframes(mover, [trackOf(chosen)], options);
    playKeyframes(line, [playhead], options);
  };

  const choose = (index: number, ease: Interpolation) => {
    const chosen = eases().with(index, ease);
    setEases(chosen);
    play(chosen);
  };

  return (
    <div class="ui-stack" style={{ width: "min(100%, 27rem)" }}>
      <svg
        viewBox={`-6 -14 ${GRAPH.width + 12} ${GRAPH.height + 28}`}
        width="100%"
        role="img"
        aria-label="The value over time"
        style={{ color: "var(--accent-fill)" }}
        fill="none"
        stroke="currentcolor"
        stroke-width="2"
      >
        <line
          ref={(el) => {
            line = el;
          }}
          y2={GRAPH.height}
          stroke-width="1"
          stroke-opacity="0.4"
        />
        <path d={curveOf(keyframes(trackOf(eases())))} />
        <For each={moments}>
          {(moment) => {
            const { x, y } = pointOf(moment.at, moment.value);
            return (
              <rect
                x={x - 4}
                y={y - 4}
                width="8"
                height="8"
                transform={`rotate(45 ${x} ${y})`}
                style={{ fill: "var(--card-bg)" }}
              />
            );
          }}
        </For>
      </svg>

      {/* As wide as the room the dot has, so 100% carries it to the end. */}
      <div
        style={{ width: "calc(100% - 1.5rem)" }}
        ref={(el) => {
          mover = el;
        }}
      >
        <div
          style={{
            width: "1.5rem",
            height: "1.5rem",
            "border-radius": "50%",
            background: "var(--accent-fill)",
          }}
        />
      </div>

      <div class="ui-auto-grid" style={{ "--grid-min": "8.5rem" }}>
        <For each={moments}>
          {(moment, index) => (
            <Select
              label={`At ${moment.at * 100}%`}
              options={presets}
              value={eases()[index()]}
              onValueChange={(ease) => choose(index(), ease as Interpolation)}
            />
          )}
        </For>
      </div>

      <Button onClick={() => play(eases())}>Play</Button>
    </div>
  );
}
