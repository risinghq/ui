<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/overlay.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A link whose target is previewed while the pointer rests on it.
-->
<script lang="ts">
  import {
    HoverCard as BaseHoverCard,
    HoverCardTrigger,
    HoverCardContent,
  } from "@ui-sdk/svelte/hover-card";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.ts";
  import type { HoverCardProps } from "./shared.ts";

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
  }: HoverCardProps = $props();
  const partProps = withBound<HoverCardProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const options = omit(partProps, "trigger", "href", "children", "side");
</script>

<BaseHoverCard {...options}
  ><HoverCardTrigger href={partProps.href}
    >{@render draw(partProps.trigger)}</HoverCardTrigger
  ><HoverCardContent side={partProps.side}
    >{@render draw(partProps.children)}</HoverCardContent
  ></BaseHoverCard
>
