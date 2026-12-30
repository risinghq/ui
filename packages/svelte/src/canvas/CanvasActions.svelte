<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The history, zoom and selection buttons: CanvasActionList by default.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import Provided from "../Provided.svelte";
  import CanvasActionList from "./CanvasActionList.svelte";
  import { parts, BarContext, type Div } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const props: Div = $props();
</script>

<parts.Actions {...omit(props, "children") as object}
  >{#snippet children(state)}<Provided context={BarContext} value={state}
      >{#if props.children != null}{@render draw(
          props.children,
        )}{:else}<CanvasActionList></CanvasActionList>{/if}</Provided
    >{/snippet}</parts.Actions
>
