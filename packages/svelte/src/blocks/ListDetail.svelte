<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A list beside the item it selects; one pane at a time when narrow.
-->
<script lang="ts" generics="T">
  import { Button } from "../button.ts";
  import { draw } from "../Draw.svelte";
  import { omit, createSignal, createMemo } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ListDetailProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: ListDetailProps<T> = $props();

  const words = useWords();
  const rest = omit(
    props,
    "class",
    "items",
    "itemKey",
    "label",
    "meta",
    "detail",
    "selected",
    "onSelect",
    "empty",
    "backLabel",
  );
  const [selected, setSelected] = createSignal(() => props.selected);
  const current = createMemo(() => {
    const key = selected();
    return key === undefined
      ? undefined
      : props.items.find((item) => props.itemKey(item) === key);
  });
  const select = (key: string | undefined) => {
    setSelected(key);
    props.onSelect?.(key);
  };
</script>

<div
  {...rest}
  data-slot="list-detail"
  class={props.class}
  data-selected={current() ? "" : undefined}
>
  <ul data-slot="list-detail-list">
    {#each props.items as item (item)}<li>
        <button
          type="button"
          aria-current={props.itemKey(item) === selected() ? "true" : undefined}
          onclick={() => select(props.itemKey(item))}
          ><span data-slot="list-detail-title">{@render props.label(item)}</span
          >{#if props.meta}{const meta = $derived(props.meta!)}<span
              data-slot="list-detail-meta">{@render meta(item)}</span
            >{/if}</button
        >
      </li>{/each}
  </ul>
  <div data-slot="list-detail-pane">
    {#if current()}{const entry = $derived(current()!)}<Button
        data-list-detail-back=""
        variant="ghost"
        size="sm"
        onclick={() => select(undefined)}
        >{props.backLabel ?? words.back}</Button
      >{@render props.detail(entry)}{:else}<div data-slot="list-detail-empty">
        {#if props.empty != null}{@render draw(
            props.empty,
          )}{:else}{words.nothingSelected}{/if}
      </div>{/if}
  </div>
</div>
