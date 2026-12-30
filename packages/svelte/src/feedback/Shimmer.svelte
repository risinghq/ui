<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/feedback.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Text with a light sweeping across it, for work still running.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import type { ShimmerProps } from "./shared.ts";

  import "@risinghq/ui/theme/feedback.css";

  const props: ShimmerProps = $props();
</script>

<span
  data-slot="shimmer"
  data-once={props.once ? "" : undefined}
  class={props.class}>{@render draw(props.children)}</span
>
