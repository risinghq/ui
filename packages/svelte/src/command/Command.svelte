<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/command.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { runCommands } from "@risinghq/ui/command";
  import { rank } from "@risinghq/ui/match";
  import { isApple } from "@risinghq/ui/shortcut";

  import { createSignal, onSettled, createEffect, ref } from "../part.ts";
  import { Rows } from "../rows.ts";
  import { useWords } from "../words.ts";
  import type { CommandProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/command.css";

  const props: CommandProps = $props();

  const words = useWords();
  const id = $props.id();
  const [query, setQuery] = createSignal("");
  const [onApple, setOnApple] = createSignal(false);
  const [input, setInput] = createSignal<HTMLInputElement>();
  const [list, setList] = createSignal<HTMLElement>();
  const entries = () =>
    query().trim()
      ? rank(props.items, query())
      : (props.emptyItems ?? props.items);

  onSettled(() => {
    setOnApple(isApple());
  });
  createEffect(
    () => ({ field: input(), rows: list() }),
    ({ field, rows }) =>
      field && rows
        ? runCommands(field, rows, {
            entries: () => props.items,
            search: (text) => setQuery(text),
            run: (value) => props.onAction?.(value),
          })
        : undefined,
  );
</script>

<div data-slot="command" class={props.class}>
  <input
    type="text"
    role="combobox"
    data-slot="command-input"
    aria-label={props.label}
    aria-expanded="true"
    aria-controls={`${id}-list`}
    aria-autocomplete="list"
    placeholder={props.placeholder ?? props.label}
    autocomplete="off"
    spellcheck="false"
    autofocus={props.autofocus}
    {@attach ref(setInput)}
  /><Rows
    id={`${id}-list`}
    entries={entries()}
    label={props.label}
    isApple={onApple()}
    empty={props.empty ?? words.noCommand}
    listRef={setList}
  ></Rows>
</div>
