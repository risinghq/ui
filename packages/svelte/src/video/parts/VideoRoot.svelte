<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/video/parts.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The box. It holds one VideoClip and at most one VideoToggle, and plays the
clip only while the box is on screen.
-->
<script lang="ts">
  import { video } from "@risinghq/ui/video";
  import type { HTMLAttributes } from "svelte/elements";

  import type { Without } from "../../content.ts";
  import { draw } from "../../Draw.svelte";
  import { createSignal, createEffect, omit, ref } from "../../part.svelte.ts";

  const props: Without<HTMLAttributes<HTMLDivElement>, "ref"> = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? video(el) : undefined));
</script>

<div data-slot="video" {...omit(props, "children")} {@attach ref(setRoot)}>
  {@render draw(props.children)}
</div>
