<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/combobox.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { runCombobox } from "@risinghq/ui/combobox";
  import { controlAttributes } from "@risinghq/ui/field";
  import { itemsOf, find } from "@risinghq/ui/match";

  import { FieldContext } from "../field.ts";
  import {
    useContext,
    untrack,
    createSignal,
    createMemo,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { Rows } from "../rows.ts";
  import { useWords } from "../words.ts";
  import type { Picked } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/combobox.css";
  import "@risinghq/ui/theme/overlay.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: Picked = $props();
  const partProps = withBound<Picked>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const field = useContext(FieldContext);
  const id = $props.id();
  const first = untrack(() => partProps.defaultValue ?? null);
  const [own, setOwn] = createSignal<string | null>(first);
  const [query, setQuery] = createSignal("");
  const [input, setInput] = createSignal<HTMLInputElement>();
  const [trigger, setTrigger] = createSignal<HTMLButtonElement>();
  const [popup, setPopup] = createSignal<HTMLElement>();
  const [list, setList] = createSignal<HTMLElement>();

  const picked = () =>
    partProps.value === undefined ? own() : partProps.value;
  // Held, so that new options with the same label leave what is being typed.
  const label = createMemo(
    () =>
      itemsOf(partProps.options).find(({ value }) => value === picked())
        ?.label ?? "",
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
                partProps.onValueChange?.(value);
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
</script>

<div data-slot="combobox">
  <input
    type="text"
    role="combobox"
    data-slot="input"
    {...controlAttributes({ "aria-label": partProps["aria-label"] }, field())}
    aria-label={partProps["aria-label"]}
    name={undefined}
    aria-expanded="false"
    aria-controls={`${id}-list`}
    aria-autocomplete="list"
    placeholder={partProps.placeholder}
    required={partProps.required}
    autocomplete="off"
    spellcheck="false"
    defaultValue={firstLabel}
    style:anchor-name={`--${id}`}
    {@attach ref(setInput)}
  /><input
    type="hidden"
    name={field().name}
    value={picked() ?? ""}
    disabled={field().isDisabled || !field().name}
  /><button
    type="button"
    tabindex={-1}
    data-slot="combobox-trigger"
    aria-label={words.showOptions}
    aria-controls={`${id}-list`}
    disabled={field().isDisabled}
    {@attach ref(setTrigger)}
  ></button>
  <div
    popover="manual"
    data-slot="combobox-content"
    data-anchored=""
    data-align="start"
    style:position-anchor={`--${id}`}
    {@attach ref(setPopup)}
  >
    <Rows
      id={`${id}-list`}
      entries={find(partProps.options, query())}
      picked={picked()}
      label={partProps["aria-label"]}
      labelledBy={partProps["aria-label"] ? undefined : field().labelId}
      empty={partProps.empty ?? words.noOption}
      listRef={setList}
    ></Rows>
  </div>
</div>
