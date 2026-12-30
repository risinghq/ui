<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The drawing surface. Pans, zooms and draws with the current tool.
-->
<script lang="ts">
  import type { Without } from "../content.ts";
  import Shape from "./Shape.svelte";
  import { parts, HANDLES, type Div } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const props: Without<Div, "children"> = $props();
</script>

<parts.Surface {...props as object}
  >{#snippet children(state)}<parts.World
      ><parts.Scene
        >{#each state.scene.shapes as shape (shape.id)}<Shape {shape}
          ></Shape>{/each}<parts.Draft></parts.Draft></parts.Scene
      ><parts.Frame
        >{#if state.handles}{#each HANDLES as handle}<parts.Handle
              value={handle}
            ></parts.Handle>{/each}{/if}</parts.Frame
      >{#if state.editing}<parts.Editor></parts.Editor>{/if}</parts.World
    ><parts.Lasso></parts.Lasso><parts.Instructions
      >{state.instructions}</parts.Instructions
    >{/snippet}</parts.Surface
>
