<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/disclosure.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Collapsible as BaseCollapsible,
    CollapsibleTrigger,
    CollapsiblePanel,
  } from "@ui-sdk/svelte/collapsible";

  import { draw } from "../Draw.svelte";
  import { withBound } from "../part.ts";
  import type { CollapsibleProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/collapsible.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/tabs-icons.css";
  import "@risinghq/ui/theme/tabs-steps.css";

  let {
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    ...given
  }: CollapsibleProps = $props();
  const partProps = withBound<CollapsibleProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });
</script>

<BaseCollapsible
  open={partProps.open}
  defaultOpen={partProps.defaultOpen}
  onOpenChange={(open) => partProps.onOpenChange?.(open)}
  ><CollapsibleTrigger>{@render draw(partProps.title)}</CollapsibleTrigger
  ><CollapsiblePanel>{@render draw(partProps.children)}</CollapsiblePanel
  ></BaseCollapsible
>
