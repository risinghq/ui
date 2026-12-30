<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/range.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { placeOf } from "@risinghq/ui/range";

  import { percent, type MeterProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/progress.css";
  import "@risinghq/ui/theme/slider.css";

  const props: MeterProps = $props();

  const id = $props.id();
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const share = () => placeOf(props.value, min(), max());
</script>

<div
  data-slot="meter"
  class={props.class}
  role="meter"
  aria-labelledby={id}
  aria-valuemin={min()}
  aria-valuemax={max()}
  aria-valuenow={props.value}
  aria-valuetext={percent(share())}
>
  <span data-slot="meter-label" {id}>{props.label}</span><span
    data-slot="meter-value"
    aria-hidden="true">{percent(share())}</span
  >
  <div data-slot="meter-track">
    <div data-slot="meter-indicator" style:--at={share()}></div>
  </div>
</div>
