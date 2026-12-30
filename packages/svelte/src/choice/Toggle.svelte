<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/choice.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A button that stays pressed. An icon-only toggle needs an aria-label.
-->
<script lang="ts">
  import { Toggle as BaseToggle } from "@ui-sdk/svelte/toggle";

  import { withBound } from "../part.ts";
  import type { ToggleProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/segmented.css";

  let {
    pressed: boundPressed = $bindable(),
    onPressedChange: tellPressed,
    ...given
  }: ToggleProps = $props();
  const partProps = withBound<ToggleProps>(given, {
    pressed: {
      get: () => boundPressed,
      set: (next) => (boundPressed = next),
      tell: () => tellPressed,
    },
  });
</script>

<BaseToggle {...partProps}></BaseToggle>
