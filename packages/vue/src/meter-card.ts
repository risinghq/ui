// Written by scripts/vue-from-solid.ts from packages/solid/src/meter-card.tsx.
// Change that file and run `bun run vue`.

// A card that is filled as far as its value. Painted by the theme's
// meter-card.css, which also counts the number up.

import { type CSSProperties } from "vue";

import { component, type Child } from "./component.ts";
import { h } from "./part.ts";

import "@risinghq/ui/theme/meter-card.css";

export type MeterCardProps = {
  label: string;
  value: number;
  /** What a full card stands for. Defaults to 100. */
  max?: number;
  /** Stands after the number. Defaults to "%". */
  unit?: string;
  icon?: () => Child;
  class?: string;
  style?: CSSProperties;
};

export const MeterCard = component<MeterCardProps>((props) => {
  const max = () => props.max ?? 100;
  const unit = () => props.unit ?? "%";

  return h(
    "div",
    {
      "data-slot": "meter-card",
      role: "meter",
      "aria-label": props.label,
      "aria-valuemin": 0,
      "aria-valuemax": max(),
      "aria-valuenow": props.value,
      "aria-valuetext": `${props.value}${unit()}`,
      class: props.class,
      style: {
        ...props.style,
        "--meter-card-share": props.value / max(),
        "--meter-card-count": Math.round(props.value),
      },
    },
    [
      h("div", { "data-slot": "meter-card-fill" }, [
        h("span", { "data-slot": "meter-card-label" }, [props.label]),
        props.icon
          ? h("span", { "data-slot": "meter-card-icon" }, [props.icon()])
          : undefined,
        h("span", { "data-slot": "meter-card-value" }, [
          h("span", null, [unit()]),
        ]),
      ]),
    ],
  );
});
