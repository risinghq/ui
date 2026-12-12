<script lang="ts" module>
  import type { ClassValue } from "svelte/elements";

  export type ProgressProps = {
    label: string;
    /** From 0 to 100. `null` shows work of unknown length. */
    value: number | null;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Progress as Base,
    ProgressIndicator,
    ProgressLabel,
    ProgressTrack,
    ProgressValue,
  } from "@ui-sdk/svelte/progress";

  let { label, ...rest }: ProgressProps = $props();
</script>

<Base {...rest}>
  <ProgressLabel>{label}</ProgressLabel>
  <ProgressValue />
  <ProgressTrack><ProgressIndicator /></ProgressTrack>
</Base>
