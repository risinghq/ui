<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/flow.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { portsOf, portKey, type FlowNode } from "@risinghq/ui/flow";

  import { parts } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/flow.css";

  const props: { node: FlowNode; side: "in" | "out" } = $props();
</script>

{#each portsOf(props.node, props.side) as port (port.id)}<parts.Port
    value={portKey(props.side, props.node.id, port.id)}
    >{#if port.label}<span data-slot="flow-port-label">{port.label}</span
      >{/if}</parts.Port
  >{/each}
