<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/section.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Two children side by side that stack when the row is narrower than
--pair-wrap.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { PairProps } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";

  const props: PairProps = $props();

  const rest = omit(props, "flip");
</script>

<div
  {...omit(rest, "children")}
  data-slot="pair"
  data-flip={props.flip ? "" : undefined}
>
  {@render draw(rest.children)}
</div>
