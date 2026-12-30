<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/resizable.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Resizable as ResizableRoot,
    ResizablePanel,
    ResizableHandle,
  } from "@ui-sdk/svelte/resizable";

  import { draw } from "../Draw.svelte";
  import { omit, createMemo, withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ResizableProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/resizable.css";

  let {
    layout: boundLayout = $bindable(),
    onLayoutChange: tellLayout,
    ...given
  }: ResizableProps = $props();
  const partProps = withBound<ResizableProps>(given, {
    layout: {
      get: () => boundLayout,
      set: (next) => (boundLayout = next),
      tell: () => tellLayout,
    },
  });

  const words = useWords();
  const rest = omit(partProps, "panels", "handleLabel");
  // Reading props.panels builds the elements in it, so it is read once.
  const panels = createMemo(() => partProps.panels);
</script>

<ResizableRoot {...rest}
  >{#each panels() as panel, index (panel.value)}<ResizablePanel
      id={panel.value}
      role="group"
      aria-label={panel.label}
      defaultSize={panel.size}
      minSize={panel.min}
      maxSize={panel.max}
      collapsible={panel.collapsible}
      collapsedSize={panel.collapsedSize}
      >{@render draw(panel.content)}</ResizablePanel
    >{#if index < panels().length - 1}<ResizableHandle
        aria-label={partProps.handleLabel?.(panel) ?? words.resize(panel.label)}
      ></ResizableHandle>{/if}{/each}</ResizableRoot
>
