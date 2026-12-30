<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/dialog.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A modal window with a title, a body, actions and a close button.
-->
<script lang="ts">
  import { withBound } from "../part.ts";
  import { Frame } from "../window.ts";
  import { useWords } from "../words.ts";
  import DialogClose from "./DialogClose.svelte";
  import { SLOTS, type DialogProps } from "./shared.ts";

  import "@risinghq/ui/theme/dialog.css";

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
</script>

<Frame {...partProps} slots={SLOTS}
  >{#snippet corner()}<DialogClose aria-label={words.close}
    ></DialogClose>{/snippet}</Frame
>
