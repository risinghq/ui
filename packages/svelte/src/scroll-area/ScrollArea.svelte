<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/scroll-area.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import type { ScrollAreaProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/scroll-area.css";

  const props: ScrollAreaProps = $props();
</script>

<div
  data-slot="scroll-area"
  class={props.class}
  style:--scroll-area-height={props.height ? props.height : undefined}
>
  <div
    data-slot="scroll-area-viewport"
    role="region"
    aria-label={props.label}
    tabindex={0}
  >
    <div data-slot="scroll-area-content">{@render draw(props.children)}</div>
  </div>
</div>
