<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/choice.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A button that stays pressed. An icon-only toggle needs an aria-label.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit, createSignal, untrack, withBound } from "../part.ts";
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

  const rest = omit(partProps, "pressed", "defaultPressed", "onPressedChange");
  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultPressed ?? false),
  );
  const isPressed = () => partProps.pressed ?? own();

  function press() {
    const next = !isPressed();
    setOwn(next);
    partProps.onPressedChange?.(next);
  }
</script>

<button
  {...omit(rest, "children")}
  type="button"
  data-slot="toggle"
  aria-pressed={isPressed() ? "true" : "false"}
  data-pressed={isPressed() ? "" : undefined}
  data-disabled={partProps.disabled ? "" : undefined}
  onclick={press}>{@render draw(rest.children)}</button
>
