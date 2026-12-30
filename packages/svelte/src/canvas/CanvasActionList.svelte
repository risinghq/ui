<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Every history, zoom and selection button the canvas allows.
-->
<script lang="ts">
  import { useContext } from "../part.svelte.ts";
  import CanvasBack from "./CanvasBack.svelte";
  import CanvasDuplicate from "./CanvasDuplicate.svelte";
  import CanvasExport from "./CanvasExport.svelte";
  import CanvasFill from "./CanvasFill.svelte";
  import CanvasFit from "./CanvasFit.svelte";
  import CanvasFront from "./CanvasFront.svelte";
  import CanvasRedo from "./CanvasRedo.svelte";
  import CanvasRemove from "./CanvasRemove.svelte";
  import CanvasUndo from "./CanvasUndo.svelte";
  import CanvasZoom from "./CanvasZoom.svelte";
  import CanvasZoomIn from "./CanvasZoomIn.svelte";
  import CanvasZoomOut from "./CanvasZoomOut.svelte";
  import { BarContext } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const state = useContext(BarContext)!;
</script>

{#if !state.readonly}<CanvasUndo></CanvasUndo><CanvasRedo
  ></CanvasRedo>{/if}<CanvasZoomOut></CanvasZoomOut><CanvasZoom
></CanvasZoom><CanvasZoomIn></CanvasZoomIn><CanvasFit
></CanvasFit>{#if !state.readonly}<CanvasFill></CanvasFill><CanvasFront
  ></CanvasFront><CanvasBack></CanvasBack><CanvasDuplicate
  ></CanvasDuplicate><CanvasRemove></CanvasRemove>{/if}<CanvasExport
></CanvasExport>
