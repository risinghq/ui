<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A card with the edges of more cards behind it.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/art.css";

  const props: Attrs<HTMLDivElement> & { behind?: number } = $props();

  const rest = omit(props, "behind", "children");
</script>

<div {...rest} data-slot="card-pile">
  {#each Array.from({ length: props.behind ?? 2 }, (_, i) => (props.behind ?? 2) - i) as depth}<span
      data-slot="card-pile-back"
      style:--depth={depth}
    ></span>{/each}
  <div data-slot="card-pile-front">{@render draw(props.children)}</div>
</div>
