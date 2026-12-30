<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/flow.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Draws a canvas and its tools when it has no children.
-->
<script lang="ts" generics="Data = unknown">
  import type { FlowOptions } from "@risinghq/ui/flow";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.svelte.ts";
  import FlowCanvas from "./FlowCanvas.svelte";
  import FlowTools from "./FlowTools.svelte";
  import { parts, type FlowProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/flow.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    selected: boundSelected = $bindable(),
    onSelectedChange: tellSelected,
    ...given
  }: FlowProps<Data> = $props();
  const partProps = withBound<FlowProps<Data>>(given, {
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
  });
</script>

<parts.Root {...omit(partProps, "children") as FlowOptions}
  >{#if partProps.children != null}{@render draw(
      partProps.children,
    )}{:else}<FlowCanvas></FlowCanvas><FlowTools></FlowTools>{/if}</parts.Root
>
