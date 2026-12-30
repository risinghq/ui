<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/section.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A short line above a heading: a release, a category.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { Attrs } from "./shared.ts";

  const props: Attrs<HTMLParagraphElement> = $props();
</script>

<p {...omit(props, "children")} data-slot="eyebrow">
  {@render draw(props.children)}
</p>
