<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/flow.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts" generics="Data = unknown">
  import type { FlowNode } from "@risinghq/ui/flow";

  import { Minus } from "../icons.ts";
  import { omit } from "../part.svelte.ts";
  import Ports from "./Ports.svelte";
  import { parts, type FlowCanvasProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/flow.css";

  const props: FlowCanvasProps<Data> = $props();
</script>

<parts.Canvas {...omit(props, "children") as object}
  >{#snippet children(state)}<parts.World
      ><parts.Edges
        >{#each state.graph.edges as edge (edge.id)}<parts.Edge value={edge.id}
          ></parts.Edge><parts.EdgeHit value={edge.id}
          ></parts.EdgeHit>{/each}</parts.Edges
      ><parts.Nodes
        >{#each state.graph.nodes as node (node.id)}<parts.Node value={node.id}
            >{#if props.children}{@render props.children(
                node as FlowNode<Data>,
              )}{:else}{node.label}{/if}<Ports {node} side="in"></Ports><Ports
              {node}
              side="out"
            ></Ports></parts.Node
          >{/each}</parts.Nodes
      >{#if !state.readonly}{#each state.graph.edges as edge (edge.id)}<parts.Unlink
            value={edge.id}><Minus></Minus></parts.Unlink
          >{/each}<parts.Edges><parts.Wire></parts.Wire></parts.Edges
        >{/if}</parts.World
    ><parts.Lasso></parts.Lasso><parts.Instructions
      >{state.instructions}</parts.Instructions
    >{/snippet}</parts.Canvas
>
