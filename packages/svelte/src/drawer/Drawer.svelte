<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/drawer.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A sheet that slides in from an edge, with a title, a body and actions. A
finger can throw it back over that edge. `modal={false}` leaves the page
behind it lit and in use.
-->
<script lang="ts">
  import { omit, withBound } from "../part.ts";
  import { Frame } from "../window.ts";
  import { SLOTS, WAY_OUT, type DrawerProps } from "./shared.ts";

  import "@risinghq/ui/theme/drawer.css";

  let {
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    ...given
  }: DrawerProps = $props();
  const partProps = withBound<DrawerProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const rest = omit(partProps, "side");
</script>

<Frame
  {...rest}
  slots={SLOTS}
  data-side={partProps.side ?? "bottom"}
  swipeTo={WAY_OUT[partProps.side ?? "bottom"]}
></Frame>
