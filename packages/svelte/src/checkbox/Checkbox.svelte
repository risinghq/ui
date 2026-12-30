<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/checkbox.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Checkbox as BaseCheckbox,
    CheckboxIndicator,
  } from "@ui-sdk/svelte/checkbox";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.ts";
  import type { CheckboxProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/checkbox.css";

  let {
    checked: boundChecked = $bindable(),
    onCheckedChange: tellChecked,
    ...given
  }: CheckboxProps = $props();
  const partProps = withBound<CheckboxProps>(given, {
    checked: {
      get: () => boundChecked,
      set: (next) => (boundChecked = next),
      tell: () => tellChecked,
    },
  });

  const rest = omit(partProps, "children", "class");
</script>

{#snippet control()}<BaseCheckbox {...rest}
    ><CheckboxIndicator></CheckboxIndicator></BaseCheckbox
  >{/snippet}{#if partProps.children}<label class={partProps.class}
    >{@render control()}{@render draw(partProps.children)}</label
  >{:else}{@render control()}{/if}
