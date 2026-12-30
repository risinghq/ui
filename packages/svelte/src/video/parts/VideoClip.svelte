<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/video/parts.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The clip: muted, looping and decorative. Its ref is the video element.
-->
<script lang="ts">
  import type { HTMLVideoAttributes } from "svelte/elements";

  import { draw } from "../../Draw.svelte";
  import { omit } from "../../part.svelte.ts";

  const props: HTMLVideoAttributes = $props();
</script>

<video
  muted
  loop
  playsinline
  preload="none"
  aria-hidden="true"
  {...omit(props, "children")}>{@render draw(props.children)}</video
>
