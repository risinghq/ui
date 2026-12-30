<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { StatProps } from "./shared.ts";

  const props: StatProps = $props();

  const rest = omit(props, "label", "value", "delta", "trend", "chart");
</script>

<div {...omit(rest, "children")} data-slot="stat">
  <p data-slot="stat-label">{@render draw(props.label)}</p>
  <p data-slot="stat-value">{@render draw(props.value)}</p>
  {#if props.delta}<p data-slot="stat-delta" data-trend={props.trend}>
      {@render draw(props.delta)}
    </p>{/if}{#if props.chart}<div data-slot="stat-chart">
      {@render draw(props.chart)}
    </div>{/if}
</div>
