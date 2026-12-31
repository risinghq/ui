<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Rows of app tiles that fade out around one large tile.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit, rowKey } from "../part.ts";
  import Drawn from "./Drawn.svelte";
  import type { IconWallProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/art.css";

  const props: IconWallProps = $props();

  const rest = omit(props, "label", "rows", "center");
</script>

<div
  {...omit(rest, "children")}
  data-slot="icon-wall"
  role="img"
  aria-label={props.label}
>
  {#each props.rows as row (row)}<div data-slot="icon-wall-row">
      {#each row as icon, place (rowKey(icon, place))}<span
          data-slot="icon-wall-tile"><Drawn glyph={icon}></Drawn></span
        >{/each}
    </div>{/each}{#if props.center}{const center = $derived(props.center!)}<span
      data-slot="icon-wall-center">{@render draw(center)}</span
    >{/if}
</div>
