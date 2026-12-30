<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/checkbox.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A checkbox that reads as on or off, labelled the same way.
-->
<script lang="ts">
  import { withBound } from "../part.ts";
  import type { SwitchProps } from "./shared.ts";
  import Tick from "./Tick.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/checkbox.css";

  let {
    checked: boundChecked = $bindable(),
    onCheckedChange: tellChecked,
    ...given
  }: SwitchProps = $props();
  const partProps = withBound<SwitchProps>(given, {
    checked: {
      get: () => boundChecked,
      set: (next) => (boundChecked = next),
      tell: () => tellChecked,
    },
  });
</script>

<Tick {...partProps} kind="switch"></Tick>
