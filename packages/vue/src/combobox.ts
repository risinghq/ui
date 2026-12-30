// Written by scripts/vue-from-solid.ts from packages/solid/src/combobox.tsx.
// Change that file and run `bun run vue`.

// A labelled text input that filters a list of options and keeps one of them.

import { runCombobox } from "@risinghq/ui/combobox";
import { controlAttributes } from "@risinghq/ui/field";
import { find, itemsOf } from "@risinghq/ui/match";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/combobox.css";
import "@risinghq/ui/theme/overlay.css";
import type { OptionEntry } from "@risinghq/ui/options";
import { useId } from "vue";

import { component, type Child } from "./component.ts";
import {
  FieldContext,
  FormField,
  FRAME_KEYS,
  type FrameProps,
} from "./field.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  omit,
  part,
  useContext,
} from "./part.ts";
import { Rows } from "./rows.ts";
import { useWords } from "./words.ts";

type Picked = {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: readonly OptionEntry[];
  /** The value of the picked option, which the form sends. Null is none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  required?: boolean;
  /** Shown when no option matches. */
  empty?: Child;
  /** Names the input when the field has no visible label. */
  "aria-label"?: string;
};

export type ComboboxProps = FrameProps & Picked & { id?: string };

const Control = part<Picked>(
  "Control",
  {
    props: [
      "options",
      "value",
      "defaultValue",
      "onValueChange",
      "placeholder",
      "empty",
    ],
    booleans: ["required"],
  },
  (props) => {
    const words = useWords();
    const field = useContext(FieldContext);
    const id = useId();
    const first = (() => props.defaultValue ?? null)();
    const [own, setOwn] = createSignal<string | null>(first);
    const [query, setQuery] = createSignal("");
    const [input, setInput] = createSignal<HTMLInputElement>();
    const [trigger, setTrigger] = createSignal<HTMLButtonElement>();
    const [popup, setPopup] = createSignal<HTMLElement>();
    const [list, setList] = createSignal<HTMLElement>();

    const picked = () => (props.value === undefined ? own() : props.value);
    // Held, so that new options with the same label leave what is being typed.
    const label = createMemo(
      () =>
        itemsOf(props.options).find(({ value }) => value === picked())?.label ??
        "",
    );
    const firstLabel = label();

    createEffect(
      () => ({
        field: input(),
        button: trigger(),
        panel: popup(),
        rows: list(),
      }),
      ({ field: control, button, panel, rows }) =>
        control && button && panel && rows
          ? runCombobox(
              { input: control, trigger: button, popup: panel, list: rows },
              {
                search: (text) => setQuery(text),
                pick(value) {
                  if (value === picked()) return;
                  setOwn(value);
                  props.onValueChange?.(value);
                },
                reset: () => setOwn(first),
                label,
              },
            )
          : undefined,
    );
    createEffect(
      () => ({ el: input(), text: label() }),
      ({ el, text }) => {
        if (el) el.value = text;
      },
    );

    return () =>
      h("div", { "data-slot": "combobox" }, [
        h("input", {
          type: "text",
          role: "combobox",
          "data-slot": "input",
          ...controlAttributes({ "aria-label": props["aria-label"] }, field()),
          "aria-label": props["aria-label"],
          name: undefined,
          "aria-expanded": "false",
          "aria-controls": `${id}-list`,
          "aria-autocomplete": "list",
          placeholder: props.placeholder,
          required: props.required,
          autocomplete: "off",
          spellcheck: "false",
          "^value": firstLabel,
          style: { "anchor-name": `--${id}` },
          ref: elementRef(setInput),
        }),
        h("input", {
          type: "hidden",
          name: field().name,
          value: picked() ?? "",
          disabled: field().isDisabled || !field().name,
        }),
        h("button", {
          type: "button",
          tabindex: -1,
          "data-slot": "combobox-trigger",
          "aria-label": words.showOptions,
          "aria-controls": `${id}-list`,
          disabled: field().isDisabled,
          ref: elementRef(setTrigger),
        }),
        h(
          "div",
          {
            popover: "manual",
            "data-slot": "combobox-content",
            "data-anchored": "",
            "data-align": "start",
            style: { "position-anchor": `--${id}` },
            ref: elementRef(setPopup),
          },
          [
            h(Rows, {
              id: `${id}-list`,
              entries: find(props.options, query()),
              picked: picked(),
              label: props["aria-label"],
              labelledBy: props["aria-label"] ? undefined : field().labelId,
              empty: props.empty ?? words.noOption,
              listRef: setList,
            }),
          ],
        ),
      ]);
  },
);

export const Combobox = component<ComboboxProps>(
  (props) => {
    const rest = omit(props, ...FRAME_KEYS) as Picked;
    return h(FormField, { ...props }, () => [h(Control, { ...rest })]);
  },
  ["required"],
);
