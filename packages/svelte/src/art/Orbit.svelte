<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Items that circle a centre. They hold still under reduced motion.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit, rowKey } from "../part.ts";
  import Drawn from "./Drawn.svelte";
  import type { OrbitProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/art.css";

  const props: OrbitProps = $props();

  const rest = omit(props, "label", "center", "rings");
</script>

<div
  {...omit(rest, "children")}
  data-slot="orbit"
  role="img"
  aria-label={props.label}
>
  {#each props.rings as items, ring (items)}<span
      data-slot="orbit-ring"
      style:--ring={ring}
      >{#each items as item, index (rowKey(item, index))}<span
          data-slot="orbit-item"
          style:--turn={index / items.length}
          ><span><Drawn glyph={item}></Drawn></span></span
        >{/each}</span
    >{/each}<span data-slot="orbit-center">{@render draw(props.center)}</span>
</div>
