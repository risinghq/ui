<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chart.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Rows ranked by value, each behind a bar as long as its share of the top.
-->
<script lang="ts">
  import { shares, formatNumber } from "@risinghq/ui/chart";

  import { omit, createMemo } from "../part.ts";
  import { f, type BarListProps } from "./shared.ts";

  import "@risinghq/ui/theme/charts.css";

  const props: BarListProps = $props();

  const rest = omit(props, "items", "unit", "decimals");
  const rows = createMemo(() => {
    const sorted = [...props.items].sort((a, b) => b.value - a.value);
    const share = shares(sorted.map((item) => item.value));
    return sorted.map((item, i) => ({ ...item, share: share[i]! }));
  });
</script>

<ol {...omit(rest, "children")} data-slot="bar-list">
  {#each rows() as row (row)}<li style:--share={f(row.share)}>
      {#if row.href}<a data-slot="bar-list-name" href={row.href}>{row.name}</a
        >{:else}<span data-slot="bar-list-name">{row.name}</span>{/if}<span
        data-slot="bar-list-value">{formatNumber(row.value, props)}</span
      >
    </li>{/each}
</ol>
