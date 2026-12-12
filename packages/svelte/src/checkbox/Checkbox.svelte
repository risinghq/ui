<!-- A checkbox with its label beside it; components.css draws the check
  mark. Without children, name it with aria-label. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Checkbox as Base,
    CheckboxIndicator,
    type CheckedState,
  } from "@ui-sdk/svelte/checkbox";
  import type { ComponentProps, Snippet } from "svelte";
  import type { ClassValue } from "svelte/elements";

  let {
    checked = $bindable(),
    class: cls,
    children,
    ...rest
  }: Omit<ComponentProps<typeof Base>, "children"> & {
    checked?: CheckedState;
    class?: ClassValue;
    children?: Snippet;
  } = $props();
</script>

{#if children}
  <label class={cls}>
    <Base bind:checked {...rest}><CheckboxIndicator /></Base>
    {@render children()}
  </label>
{:else}
  <Base bind:checked {...rest}><CheckboxIndicator /></Base>
{/if}
