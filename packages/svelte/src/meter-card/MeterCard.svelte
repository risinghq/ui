<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/meter-card.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { css } from "../part.svelte.ts";
  import type { MeterCardProps } from "./shared.ts";

  import "@risinghq/ui/theme/meter-card.css";

  const props: MeterCardProps = $props();

  const max = () => props.max ?? 100;
  const unit = () => props.unit ?? "%";
</script>

<div
  data-slot="meter-card"
  role="meter"
  aria-label={props.label}
  aria-valuemin={0}
  aria-valuemax={max()}
  aria-valuenow={props.value}
  aria-valuetext={`${props.value}${unit()}`}
  class={props.class}
  style={css(props.style)}
  style:--meter-card-share={props.value / max()}
  style:--meter-card-count={Math.round(props.value)}
>
  <div data-slot="meter-card-fill">
    <span data-slot="meter-card-label">{props.label}</span>{#if props.icon}<span
        data-slot="meter-card-icon">{@render props.icon()}</span
      >{/if}<span data-slot="meter-card-value"><span>{unit()}</span></span>
  </div>
</div>
