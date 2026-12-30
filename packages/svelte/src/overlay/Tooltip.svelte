<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/overlay.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A short label shown while the pointer rests on, or focus is on, its trigger.
-->
<script lang="ts">
  import {
    Tooltip as BaseTooltip,
    TooltipTrigger,
    TooltipContent,
  } from "@ui-sdk/svelte/tooltip";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.ts";
  import { variant, type TooltipProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/dialog.css";
  import "@risinghq/ui/theme/drawer.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/toast.css";
  import "@risinghq/ui/theme/tooltip.css";

  let {
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    ...given
  }: TooltipProps = $props();
  const partProps = withBound<TooltipProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const options = omit(partProps, "content", "children", "variant", "side");
</script>

<BaseTooltip {...options}
  ><TooltipTrigger data-variant={variant(partProps.variant)}
    >{@render draw(partProps.children)}</TooltipTrigger
  ><TooltipContent side={partProps.side}
    >{@render draw(partProps.content)}</TooltipContent
  ></BaseTooltip
>
