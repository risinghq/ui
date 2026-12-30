<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Draws the board and its toolbars when it has no children.
-->
<script lang="ts">
  import type { CanvasOptions } from "@risinghq/ui/canvas";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.svelte.ts";
  import CanvasActions from "./CanvasActions.svelte";
  import CanvasBoard from "./CanvasBoard.svelte";
  import CanvasTools from "./CanvasTools.svelte";
  import { parts, type CanvasProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    selected: boundSelected = $bindable(),
    onSelectedChange: tellSelected,
    tool: boundTool = $bindable(),
    onToolChange: tellTool,
    ...given
  }: CanvasProps = $props();
  const partProps = withBound<CanvasProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
    selected: {
      get: () => boundSelected,
      set: (next) => (boundSelected = next),
      tell: () => tellSelected,
    },
    tool: {
      get: () => boundTool,
      set: (next) => (boundTool = next),
      tell: () => tellTool,
    },
  });
</script>

<parts.Root {...omit(partProps, "children") as CanvasOptions}
  >{#if partProps.children != null}{@render draw(
      partProps.children,
    )}{:else}<CanvasBoard></CanvasBoard><CanvasTools
    ></CanvasTools><CanvasActions></CanvasActions>{/if}</parts.Root
>
