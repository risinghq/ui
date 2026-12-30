<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A button for one action. It shows `icon` unless it has children.
-->
<script lang="ts">
  import type { CanvasAction } from "@risinghq/ui/canvas";

  import type { Content } from "../content.ts";
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import { parts, type Button } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const props: Button & { action: CanvasAction; icon: Content } = $props();
</script>

<parts.Action
  value={props.action}
  {...omit(props, "action", "icon", "children") as object}
  >{#if props.children != null}{@render draw(
      props.children,
    )}{:else}{@render draw(props.icon)}{/if}</parts.Action
>
