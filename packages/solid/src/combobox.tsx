// A labelled text input that filters a list of options and keeps one of them.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/combobox.css";
import "@risinghq/ui/theme/overlay.css";
import { runCombobox } from "@risinghq/ui/combobox";
import { controlAttributes } from "@risinghq/ui/field";
import { find, itemsOf } from "@risinghq/ui/match";
import type { OptionEntry } from "@risinghq/ui/options";
import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  omit,
  untrack,
  useContext,
} from "solid-js";

import {
  FieldContext,
  FormField,
  FRAME_KEYS,
  type FrameProps,
} from "./field.tsx";
import { Rows } from "./rows.tsx";
import { useWords } from "./words.tsx";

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
  empty?: JSX.Element;
  /** Names the input when the field has no visible label. */
  "aria-label"?: string;
};

export type ComboboxProps = FrameProps & Picked & { id?: string };

function Control(props: Picked) {
  const words = useWords();
  const field = useContext(FieldContext);
  const id = createUniqueId();
  const first = untrack(() => props.defaultValue ?? null);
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
  const firstLabel = untrack(label);

  createEffect(
    () => ({ field: input(), button: trigger(), panel: popup(), rows: list() }),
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

  return (
    <div data-slot="combobox">
      <input
        type="text"
        role="combobox"
        data-slot="input"
        {...controlAttributes({ "aria-label": props["aria-label"] }, field())}
        aria-label={props["aria-label"]}
        name={undefined}
        aria-expanded="false"
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        placeholder={props.placeholder}
        required={props.required}
        autocomplete="off"
        spellcheck="false"
        defaultValue={firstLabel}
        style={{ "anchor-name": `--${id}` }}
        ref={setInput}
      />
      <input
        type="hidden"
        name={field().name}
        value={picked() ?? ""}
        disabled={field().isDisabled || !field().name}
      />
      <button
        type="button"
        tabindex={-1}
        data-slot="combobox-trigger"
        aria-label={words.showOptions}
        aria-controls={`${id}-list`}
        disabled={field().isDisabled}
        ref={setTrigger}
      />
      <div
        popover="manual"
        data-slot="combobox-content"
        data-anchored=""
        data-align="start"
        style={{ "position-anchor": `--${id}` }}
        ref={setPopup}
      >
        <Rows
          id={`${id}-list`}
          entries={find(props.options, query())}
          picked={picked()}
          label={props["aria-label"]}
          labelledBy={props["aria-label"] ? undefined : field().labelId}
          empty={props.empty ?? words.noOption}
          listRef={setList}
        />
      </div>
    </div>
  );
}

export function Combobox(props: ComboboxProps) {
  const rest = omit(props, ...FRAME_KEYS) as Picked;
  return (
    <FormField {...props}>
      <Control {...rest} />
    </FormField>
  );
}
