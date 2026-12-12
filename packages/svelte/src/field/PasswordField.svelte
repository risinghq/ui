<!-- A labelled password input with a show and hide toggle. web.css draws the
  toggle's eye icon. -->
<script lang="ts">
  import {
    PasswordInput,
    PasswordInputControl,
    PasswordInputToggle,
  } from "@ui-sdk/svelte/password-input";
  import type { ComponentProps } from "svelte";

  import FormField from "./FormField.svelte";
  import { splitFrame, type FrameProps } from "./frame.ts";

  let {
    value = $bindable(),
    visible = $bindable(),
    placeholder,
    ...props
  }: FrameProps & ComponentProps<typeof PasswordInput> & { placeholder?: string } =
    $props();

  const parts = $derived(splitFrame(props));
</script>

<FormField {...parts.frame}>
  <PasswordInput
    bind:value
    bind:visible
    {...parts.control}
    name={parts.frame.name}
    disabled={parts.frame.disabled}
  >
    <PasswordInputControl {placeholder} />
    <PasswordInputToggle />
  </PasswordInput>
</FormField>
