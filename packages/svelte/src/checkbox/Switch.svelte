<!-- A switch with its label beside it. Without children, name it with
  aria-label. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import { Switch as Base, SwitchThumb } from "@ui-sdk/svelte/switch";
  import type { ComponentProps, Snippet } from "svelte";
  import type { ClassValue } from "svelte/elements";

  let {
    checked = $bindable(),
    class: cls,
    children,
    ...rest
  }: Omit<ComponentProps<typeof Base>, "children"> & {
    checked?: boolean;
    class?: ClassValue;
    children?: Snippet;
  } = $props();
</script>

{#if children}
  <label class={cls}>
    <Base bind:checked {...rest}><SwitchThumb /></Base>
    {@render children()}
  </label>
{:else}
  <Base bind:checked {...rest}><SwitchThumb /></Base>
{/if}
