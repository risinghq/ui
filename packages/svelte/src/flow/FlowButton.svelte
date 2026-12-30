<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/flow.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A button for one tool. It shows `icon` unless it has children.
-->
<script lang="ts">
  import type { FlowTool } from "@risinghq/ui/flow";

  import type { Content } from "../content.ts";
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import { parts, type Button } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/flow.css";

  const props: Button & { tool: FlowTool; icon: Content } = $props();
</script>

<parts.Tool
  value={props.tool}
  {...omit(props, "tool", "icon", "children") as object}
  >{#if props.children != null}{@render draw(
      props.children,
    )}{:else}{@render draw(props.icon)}{/if}</parts.Tool
>
