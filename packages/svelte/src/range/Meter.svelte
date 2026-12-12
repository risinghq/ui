<script lang="ts" module>
  import type { ClassValue } from "svelte/elements";

  export type MeterProps = {
    label: string;
    value: number;
    min?: number;
    max?: number;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Meter as Base,
    MeterIndicator,
    MeterLabel,
    MeterTrack,
    MeterValue,
  } from "@ui-sdk/svelte/meter";

  let { label, ...rest }: MeterProps = $props();
</script>

<Base {...rest}>
  <MeterLabel>{label}</MeterLabel>
  <MeterValue />
  <MeterTrack><MeterIndicator /></MeterTrack>
</Base>
