<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { Icon } from "../icon.ts";
  import { omit } from "../part.ts";
  import type { StatProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: StatProps = $props();

  const rest = omit(
    props,
    "label",
    "value",
    "icon",
    "hue",
    "note",
    "chart",
    "delta",
    "trend",
    "action",
  );
</script>

<div {...omit(rest, "children")} data-slot="stat" data-hue={props.hue}>
  <p data-slot="stat-label">
    {#if props.icon}{const icon = $derived(props.icon!)}<Icon {icon}
      ></Icon>{/if}{@render draw(props.label)}
  </p>
  <p data-slot="stat-value">{@render draw(props.value)}</p>
  {#if props.delta}{const delta = $derived(props.delta!)}
    <p data-slot="stat-delta" data-trend={props.trend}>
      {@render draw(delta)}
    </p>{/if}{#if props.action}{const action = $derived(props.action!)}
    <div data-slot="stat-action">
      {@render draw(action)}
    </div>{/if}{#if props.note}{const note = $derived(props.note!)}
    <p data-slot="stat-note">
      {@render draw(note)}
    </p>{/if}{#if props.chart}{const chart = $derived(props.chart!)}
    <div data-slot="stat-chart">{@render draw(chart)}</div>{/if}
</div>
