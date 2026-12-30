<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/section.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The sentence under a heading that says what the section offers.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";

  const props: Attrs<HTMLParagraphElement> = $props();
</script>

<p {...omit(props, "children")} data-slot="lead">
  {@render draw(props.children)}
</p>
