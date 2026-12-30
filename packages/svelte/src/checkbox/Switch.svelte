<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/checkbox.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Switch as BaseSwitch, SwitchThumb } from "@ui-sdk/svelte/switch";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.ts";
  import type { SwitchProps } from "./shared.ts";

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

  const rest = omit(partProps, "children", "class");
</script>

{#snippet control()}<BaseSwitch {...rest}
    ><SwitchThumb></SwitchThumb></BaseSwitch
  >{/snippet}{#if partProps.children}<label class={partProps.class}
    >{@render control()}{@render draw(partProps.children)}</label
  >{:else}{@render control()}{/if}
