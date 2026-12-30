<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/range.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Meter as BaseMeter,
    MeterLabel,
    MeterValue,
    MeterTrack,
    MeterIndicator,
  } from "@ui-sdk/svelte/meter";

  import type { MeterProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/progress.css";
  import "@risinghq/ui/theme/slider.css";

  const props: MeterProps = $props();
</script>

<BaseMeter
  value={props.value}
  min={props.min}
  max={props.max}
  class={props.class}
  ><MeterLabel>{props.label}</MeterLabel><MeterValue></MeterValue><MeterTrack
    ><MeterIndicator></MeterIndicator></MeterTrack
  ></BaseMeter
>
