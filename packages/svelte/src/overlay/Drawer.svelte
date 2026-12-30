<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/overlay.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A sheet that slides in from an edge, with a title, a body and actions.
`modal={false}` leaves the page behind it lit and in use.
-->
<script lang="ts">
  import {
    Drawer as BaseDrawer,
    DrawerTrigger,
    DrawerBackdrop,
    DrawerContent,
    DrawerTitle,
    DrawerDescription,
  } from "@ui-sdk/svelte/drawer";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.ts";
  import { FRAMED, variant, type DrawerProps } from "./shared.ts";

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
    snapPoint: boundSnapPoint = $bindable(),
    onSnapPointChange: tellSnapPoint,
    ...given
  }: DrawerProps = $props();
  const partProps = withBound<DrawerProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
    snapPoint: {
      get: () => boundSnapPoint,
      set: (next) => (boundSnapPoint = next),
      tell: () => tellSnapPoint,
    },
  });

  const options = omit(partProps, ...FRAMED);
</script>

<BaseDrawer {...options}
  >{#if partProps.trigger}<DrawerTrigger
      data-variant={variant(partProps.variant)}
      >{@render draw(partProps.trigger)}</DrawerTrigger
    >{/if}{#if partProps.modal !== false}<DrawerBackdrop
    ></DrawerBackdrop>{/if}<DrawerContent
    ><DrawerTitle>{@render draw(partProps.title)}</DrawerTitle
    >{#if partProps.description}<DrawerDescription
        >{@render draw(partProps.description)}</DrawerDescription
      >{/if}{@render draw(partProps.children)}{#if partProps.actions}<footer
        data-slot="overlay-actions"
      >
        {@render draw(partProps.actions)}
      </footer>{/if}</DrawerContent
  ></BaseDrawer
>
