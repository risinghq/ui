<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/range.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Progress as BaseProgress,
    ProgressLabel,
    ProgressValue,
    ProgressTrack,
    ProgressIndicator,
  } from "@ui-sdk/svelte/progress";

  import type { ProgressProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";

  const props: ProgressProps = $props();
</script>

<BaseProgress
  value={props.value}
  class={props.class}
  data-label={props.hideLabel ? "hidden" : undefined}
  ><ProgressLabel class={props.hideLabel ? "ui-visually-hidden" : undefined}
    >{props.label}</ProgressLabel
  >{#if !props.hideLabel}<ProgressValue></ProgressValue>{/if}<ProgressTrack
    ><ProgressIndicator></ProgressIndicator></ProgressTrack
  ></BaseProgress
>
