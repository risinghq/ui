<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/match-list.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { findMatches, matchList } from "@risinghq/ui/match-list";

  import {
    createSignal,
    createMemo,
    createEffect,
    css,
    ref,
  } from "../part.svelte.ts";
  import { countOf, type MatchListProps } from "./shared.ts";

  import "@risinghq/ui/theme/match-list.css";

  const props: MatchListProps = $props();

  const id = $props.id();
  const [root, setRoot] = createSignal<HTMLElement>();
  const [query, setQuery] = createSignal("");
  const [active, setActive] = createSignal(0);
  const limit = () => props.limit ?? 8;
  const matches = createMemo(() => findMatches(props.options, query()));
  const shown = createMemo(() => matches().slice(0, limit()));
  const activeId = () => {
    const match = shown()[active()];
    return match ? `${id}-${match.option.value}` : undefined;
  };
  const search = (next: string) => {
    setQuery(next);
    setActive(0);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = shown().length - 1;
    const match = shown()[active()];

    if (event.key === "ArrowDown") setActive(Math.min(active() + 1, last));
    else if (event.key === "ArrowUp") setActive(Math.max(active() - 1, 0));
    else if (event.key === "Enter" && match) props.onPick?.(match.option.value);
    else if (event.key === "Escape" && query()) search("");
    else return;
    event.preventDefault();
  };
  createEffect(root, (el) => (el ? matchList(el) : undefined));
</script>

<div
  data-slot="match-list"
  dir="auto"
  class={props.class}
  style={css(props.style)}
  style:--match-list-shown={shown().length}
  style:--match-list-limit={Math.min(limit(), props.options.length)}
  {@attach ref(setRoot)}
>
  <span data-slot="match-list-band" aria-hidden="true">{query()}</span><label
    data-slot="match-list-field"
    ><span data-slot="match-list-prompt"><bdi>{props.label}</bdi></span><input
      data-slot="match-list-input"
      type="text"
      role="combobox"
      autocomplete="off"
      spellcheck="false"
      aria-expanded="true"
      aria-autocomplete="list"
      aria-controls={`${id}-rows`}
      aria-activedescendant={activeId()}
      placeholder={props.placeholder}
      value={query()}
      oninput={(event) => search(event.currentTarget.value)}
      onkeydown={onKeyDown}
    /></label
  ><span data-slot="match-list-count" role="status"
    ><bdi>{(props.countLabel ?? countOf)(matches().length, query())}</bdi></span
  >
  <div
    data-slot="match-list-rows"
    id={`${id}-rows`}
    role="listbox"
    aria-label={props.label}
  >
    {#each shown() as match, index (match.option.value)}<div
        role="option"
        id={`${id}-${match.option.value}`}
        data-slot="match-list-row"
        aria-selected={index === active() ? "true" : "false"}
        onpointermove={() => setActive(index)}
        onclick={() => props.onPick?.(match.option.value)}
      >
        <span data-slot="match-list-label"
          ><span data-slot="match-list-before">{match.before}</span><mark
            data-slot="match-list-hit">{match.hit}</mark
          ><span>{match.after}</span></span
        ><span data-slot="match-list-detail">{match.option.detail}</span>
      </div>{/each}
  </div>
</div>
