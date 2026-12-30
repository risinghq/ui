<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/overlay.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A modal window with a title, a body, actions and a close button.
-->
<script lang="ts">
  import {
    Dialog as BaseDialog,
    DialogTrigger,
    DialogBackdrop,
    DialogContent,
    DialogTitle,
    DialogDescription,
    DialogClose,
  } from "@ui-sdk/svelte/dialog";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import { FRAMED, variant, type DialogProps } from "./shared.ts";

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
  }: DialogProps = $props();
  const partProps = withBound<DialogProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const words = useWords();
  const options = omit(partProps, ...FRAMED);
</script>

<BaseDialog {...options}
  >{#if partProps.trigger}<DialogTrigger
      data-variant={variant(partProps.variant)}
      >{@render draw(partProps.trigger)}</DialogTrigger
    >{/if}<DialogBackdrop></DialogBackdrop><DialogContent
    ><DialogTitle>{@render draw(partProps.title)}</DialogTitle
    >{#if partProps.description}<DialogDescription
        >{@render draw(partProps.description)}</DialogDescription
      >{/if}{@render draw(partProps.children)}{#if partProps.actions}<footer
        data-slot="overlay-actions"
      >
        {@render draw(partProps.actions)}
      </footer>{/if}<DialogClose aria-label={words.close}
    ></DialogClose></DialogContent
  ></BaseDialog
>
