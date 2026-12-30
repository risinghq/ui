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
import {
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { FieldContext, FormField, type FrameProps } from "./field.tsx";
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
  empty?: ReactNode;
  /** Names the input when the field has no visible label. */
  "aria-label"?: string;
};

export type ComboboxProps = FrameProps & Picked & { id?: string };

const labelOf = (options: readonly OptionEntry[], picked: string | null) =>
  itemsOf(options).find(({ value }) => value === picked)?.label ?? "";

function Control({
  options,
  value,
  defaultValue = null,
  onValueChange,
  placeholder,
  required,
  empty,
  "aria-label": ariaLabel,
}: Picked) {
  const words = useWords();
  const field = useContext(FieldContext);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [first] = useState(defaultValue);
  const [own, setOwn] = useState(first);
  const [query, setQuery] = useState("");
  const picked = value === undefined ? own : value;
  const label = labelOf(options, picked);
  const [firstLabel] = useState(label);

  function pick(next: string | null) {
    if (next === picked) return;
    setOwn(next);
    onValueChange?.(next);
  }

  const latest = useRef({ pick, label });
  useEffect(() => {
    latest.current = { pick, label };
  });
  useEffect(
    () =>
      runCombobox(
        {
          input: input.current!,
          trigger: trigger.current!,
          popup: popup.current!,
          list: list.current!,
        },
        {
          search: setQuery,
          pick: (next) => latest.current.pick(next),
          reset: () => setOwn(first),
          label: () => latest.current.label,
        },
      ),
    [first],
  );
  useEffect(() => {
    input.current!.value = label;
  }, [label]);

  return (
    <div data-slot="combobox">
      <input
        type="text"
        role="combobox"
        data-slot="input"
        {...controlAttributes({ "aria-label": ariaLabel }, field)}
        aria-label={ariaLabel}
        name={undefined}
        aria-expanded="false"
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        spellCheck={false}
        defaultValue={firstLabel}
        style={{ anchorName: `--${id}` } as CSSProperties}
        ref={input}
      />
      <input
        type="hidden"
        name={field.name}
        value={picked ?? ""}
        disabled={field.isDisabled || !field.name}
      />
      <button
        type="button"
        tabIndex={-1}
        data-slot="combobox-trigger"
        aria-label={words.showOptions}
        aria-controls={`${id}-list`}
        disabled={field.isDisabled}
        ref={trigger}
      />
      <div
        popover="manual"
        data-slot="combobox-content"
        data-anchored=""
        data-align="start"
        style={{ positionAnchor: `--${id}` } as CSSProperties}
        ref={popup}
      >
        <Rows
          id={`${id}-list`}
          entries={find(options, query)}
          picked={picked}
          label={ariaLabel}
          labelledBy={ariaLabel ? undefined : field.labelId}
          empty={empty ?? words.noOption}
          listRef={list}
        />
      </div>
    </div>
  );
}

export function Combobox({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  id,
  ...control
}: ComboboxProps) {
  const frame = { label, description, error, messages, name, disabled };
  return (
    <FormField {...frame} id={id} className={className}>
      <Control {...control} />
    </FormField>
  );
}
