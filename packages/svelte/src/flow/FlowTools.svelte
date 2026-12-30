<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/flow.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Holds the buttons over the canvas: all of them when it has no children.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import FlowFit from "./FlowFit.svelte";
  import FlowRedo from "./FlowRedo.svelte";
  import FlowTidy from "./FlowTidy.svelte";
  import FlowUndo from "./FlowUndo.svelte";
  import FlowZoom from "./FlowZoom.svelte";
  import FlowZoomIn from "./FlowZoomIn.svelte";
  import FlowZoomOut from "./FlowZoomOut.svelte";
  import { parts, type FlowToolsProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/flow.css";

  const props: FlowToolsProps = $props();
</script>

<parts.Tools
  {...omit(props, "children", "side") as object}
  data-side={props.side}
  >{#snippet children(state)}{#if props.children != null}{@render draw(
        props.children,
      )}{:else}{#if !state.readonly}<FlowUndo></FlowUndo><FlowRedo
        ></FlowRedo><FlowTidy></FlowTidy>{/if}<FlowZoomOut
      ></FlowZoomOut><FlowZoom></FlowZoom><FlowZoomIn></FlowZoomIn><FlowFit
      ></FlowFit>{/if}{/snippet}</parts.Tools
>
