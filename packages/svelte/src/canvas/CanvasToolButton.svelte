<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { CanvasTool } from "@risinghq/ui/canvas";

  import { draw } from "../Draw.svelte";
  import { untrack, omit } from "../part.svelte.ts";
  import { TOOL_ICONS, parts, type CanvasToolButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const props: CanvasToolButtonProps = $props();

  const Icon = untrack(() => TOOL_ICONS[props.value]);
</script>

<parts.Tool {...omit(props, "children") as { value: CanvasTool }}
  >{#if props.children != null}{@render draw(props.children)}{:else}<Icon
    ></Icon>{/if}</parts.Tool
>
