<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Copies of one glyph that fly in from a side, blurred, and settle on their
points once the box scrolls into view. Decoration, hidden from readers.
-->
<script lang="ts">
  import { omit } from "../part.ts";
  import Drawn from "./Drawn.svelte";
  import type { FlockProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/art.css";

  const props: FlockProps = $props();

  const rest = omit(props, "glyph", "points", "from");
</script>

<div
  {...omit(rest, "children")}
  data-slot="flock"
  data-stagger={`${props.from ?? "left"} blur`}
  data-onview=""
  aria-hidden="true"
>
  {#each props.points as point (point)}<span
      data-slot="flock-item"
      style:--x={`${point[0]}%`}
      style:--y={`${point[1]}%`}><Drawn glyph={props.glyph}></Drawn></span
    >{/each}
</div>
