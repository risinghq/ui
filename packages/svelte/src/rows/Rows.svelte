<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/rows.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { itemsOf } from "@risinghq/ui/match";

  import { draw } from "../Draw.svelte";
  import { ref, rowKey } from "../part.ts";
  import Entry from "./Entry.svelte";
  import type { RowsProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/rows.css";

  const props: RowsProps = $props();

  const isEmpty = () => itemsOf(props.entries).length === 0;
</script>

<div role="status" data-slot="rows-empty">
  {#if isEmpty()}{@render draw(props.empty)}{/if}
</div>
<div
  id={props.id}
  role="listbox"
  data-slot="rows"
  aria-label={props.label}
  aria-labelledby={props.labelledBy}
  hidden={isEmpty()}
  {@attach ref((el) => props.listRef(el))}
>
  {#each props.entries as entry, place (rowKey(entry, place))}<Entry
      {entry}
      picked={props.picked}
      isApple={props.isApple}
    ></Entry>{/each}
</div>
