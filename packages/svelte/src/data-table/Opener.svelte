<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/data-table.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A row's first cell: a link or a button when the row opens something.
-->
<script lang="ts" generics="Row">
  import type { Content } from "../content.ts";
  import { draw } from "../Draw.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/pagination.css";
  import "@risinghq/ui/theme/table.css";

  const props: {
    row: Row;
    href?: (row: Row) => string;
    open?: (row: Row) => void;
    children: Content;
  } = $props();
</script>

{#if props.href}<a
    data-slot="table-row-action"
    data-bare=""
    href={props.href?.(props.row)}>{@render draw(props.children)}</a
  >{:else if props.open}<button
    type="button"
    data-slot="table-row-action"
    data-bare=""
    onclick={() => props.open?.(props.row)}
    >{@render draw(props.children)}</button
  >{:else}{@render draw(props.children)}{/if}
