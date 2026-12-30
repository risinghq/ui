<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/overlay.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A panel anchored to its trigger; focus leaving it closes it.
-->
<script lang="ts">
  import {
    Popover as BasePopover,
    PopoverTrigger,
    PopoverContent,
    PopoverTitle,
    PopoverDescription,
  } from "@ui-sdk/svelte/popover";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.ts";
  import { FRAMED, variant, type PopoverProps } from "./shared.ts";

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
  }: PopoverProps = $props();
  const partProps = withBound<PopoverProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const options = omit(partProps, ...FRAMED, "side");
</script>

<BasePopover {...options}
  ><PopoverTrigger data-variant={variant(partProps.variant)}
    >{@render draw(partProps.trigger)}</PopoverTrigger
  ><PopoverContent side={partProps.side}
    >{#if partProps.title}<PopoverTitle
        >{@render draw(partProps.title)}</PopoverTitle
      >{/if}{#if partProps.description}<PopoverDescription
        >{@render draw(partProps.description)}</PopoverDescription
      >{/if}{@render draw(partProps.children)}{#if partProps.actions}<footer
        data-slot="overlay-actions"
      >
        {@render draw(partProps.actions)}
      </footer>{/if}</PopoverContent
  ></BasePopover
>
