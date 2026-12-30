<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/video/parts.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Plays and holds the clip. aria-pressed is true while it is held.
-->
<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  import { draw } from "../../Draw.svelte";
  import { omit } from "../../part.svelte.ts";

  const props: HTMLButtonAttributes = $props();
</script>

<button
  type="button"
  data-slot="video-toggle"
  aria-pressed="false"
  {...omit(props, "children")}>{@render draw(props.children)}</button
>
