// Written by scripts/vue-from-solid.ts from packages/solid/src/wheel.tsx.
// Change that file and run `bun run vue`.

// Items on a wheel that turns to the chosen one. Painted by the theme's
// wheel.css and run by @risinghq/ui/wheel.

import { wheel } from "@risinghq/ui/wheel";
import { type CSSProperties } from "vue";

import { type Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/wheel.css";

export type WheelOption = {
  value: string;
  /** Names the item for a screen reader. */
  label: string;
  /** Draws it, at the size it has in the middle. */
  content: () => Child;
};

export type WheelProps = {
  /** Names what is picked, such as "Reaction". */
  label: string;
  options: WheelOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The last item is followed by the first. */
  loop?: boolean;
  class?: string;
  style?: CSSProperties;
};

export const Wheel = part<WheelProps>(
  "Wheel",
  {
    props: ["label", "options", "value", "defaultValue", "onValueChange"],
    booleans: ["loop"],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const [own, setOwn] = createSignal((() => props.defaultValue)());
    const place = createMemo(() => {
      const value = props.value ?? own();
      const at = props.options.findIndex((option) => option.value === value);
      return Math.max(at, 0);
    });
    const onPick = (picked: string) => {
      setOwn(picked);
      props.onValueChange?.(picked);
    };
    createEffect(root, (el) =>
      el ? wheel(el, () => ({ onPick })) : undefined,
    );

    return () =>
      h(
        "div",
        {
          "data-slot": "wheel",
          role: "radiogroup",
          "aria-label": props.label,
          "data-index": place(),
          "data-loop": props.loop ? "" : undefined,
          class: props.class,
          style: {
            ...props.style,
            "--wheel-count": props.options.length,
            "--wheel-start": place(),
          },
          ref: elementRef(setRoot),
        },
        [
          props.options.map((option, index) =>
            h(
              "button",
              {
                type: "button",
                role: "radio",
                "data-slot": "wheel-item",
                "data-value": option.value,
                "aria-label": option.label,
                "aria-checked": index === place() ? "true" : "false",
                tabindex: index === place() ? 0 : -1,
                style: { "--wheel-index": index },
              },
              [option.content()],
            ),
          ),
        ],
      );
  },
);
