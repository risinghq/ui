// Written by scripts/vue-from-solid.ts from packages/solid/src/orbit-picker.tsx.
// Change that file and run `bun run vue`.

// Items that circle the chosen one. Painted by the theme's orbit-picker.css and
// run by @risinghq/ui/orbit-picker.

import { orbitPicker } from "@risinghq/ui/orbit-picker";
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

import "@risinghq/ui/theme/orbit-picker.css";

export type OrbitPickerOption = {
  value: string;
  /** Names the item for a screen reader. */
  label: string;
  /** Draws it. An <img> fills the item. */
  content: () => Child;
};

export type OrbitPickerProps = {
  /** Names what is picked, such as "Friend". */
  label: string;
  /** Best an odd number: one in the middle, and large and small in turn. */
  options: OrbitPickerOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  class?: string;
  style?: CSSProperties;
};

export const OrbitPicker = part<OrbitPickerProps>(
  "OrbitPicker",
  {
    props: ["label", "options", "value", "defaultValue", "onValueChange"],
    booleans: [],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const [own, setOwn] = createSignal(
      (() => props.defaultValue ?? props.options[0]?.value)(),
    );
    const value = createMemo(() => props.value ?? own());
    /** Where the middle was at the start. The script trades seats from there. */
    const first = (() =>
      props.options.findIndex((option) => option.value === value()))();
    const onPick = (picked: string) => {
      setOwn(picked);
      props.onValueChange?.(picked);
    };
    createEffect(root, (el) =>
      el ? orbitPicker(el, () => ({ onPick })) : undefined,
    );

    return () =>
      h(
        "div",
        {
          "data-slot": "orbit-picker",
          role: "radiogroup",
          "aria-label": props.label,
          class: props.class,
          style: {
            ...props.style,
            "--orbit-picker-count": props.options.length,
          },
          ref: elementRef(setRoot),
        },
        [
          h("div", { "data-slot": "orbit-picker-ring" }, [
            props.options.map((option, index) =>
              h(
                "button",
                {
                  type: "button",
                  role: "radio",
                  "data-slot": "orbit-picker-item",
                  "data-value": option.value,
                  "aria-label": option.label,
                  "aria-checked": option.value === value() ? "true" : "false",
                  tabindex: option.value === value() ? 0 : -1,
                  style: {
                    "--orbit-picker-seat": index - (index > first ? 1 : 0),
                  },
                },
                [option.content()],
              ),
            ),
          ]),
        ],
      );
  },
);
