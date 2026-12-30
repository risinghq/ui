<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
One line of placeholder; size it with style or a class.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { Attrs } from "./shared.ts";

  const props: Attrs<HTMLSpanElement> = $props();
</script>

<span aria-hidden="true" {...omit(props, "children")} data-slot="skeleton"
  >{@render draw(props.children)}</span
>
