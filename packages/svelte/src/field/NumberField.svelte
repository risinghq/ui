<!-- A labelled number input with steppers. web.css draws the minus and plus
  icons. -->
<script lang="ts">
  import { FieldLabel } from "@ui-sdk/svelte/field";
  import {
    NumberInput,
    NumberInputControl,
    NumberInputDecrement,
    NumberInputGroup,
    NumberInputIncrement,
    NumberInputScrubArea,
  } from "@ui-sdk/svelte/number-input";
  import type { ComponentProps } from "svelte";

  import Content from "../shared/Content.svelte";
  import FormField from "./FormField.svelte";
  import { splitFrame, type FrameProps } from "./frame.ts";

  let {
    value = $bindable(),
    scrub = false,
    steppers = true,
    ...props
  }: FrameProps &
    ComponentProps<typeof NumberInput> & {
      /** Drag the label sideways to change the value. */
      scrub?: boolean;
      /** Shows the minus and plus buttons. On by default. */
      steppers?: boolean;
    } = $props();

  const parts = $derived(splitFrame(props));
  const label = $derived(parts.frame.label);
</script>

<FormField {...parts.frame} label={scrub ? undefined : label}>
  <NumberInput
    bind:value
    {...parts.control}
    name={parts.frame.name}
    disabled={parts.frame.disabled}
  >
    {#if scrub && label}
      <NumberInputScrubArea><FieldLabel><Content value={label} /></FieldLabel></NumberInputScrubArea>
    {/if}
    <NumberInputGroup>
      {#if steppers}<NumberInputDecrement />{/if}
      <NumberInputControl />
      {#if steppers}<NumberInputIncrement />{/if}
    </NumberInputGroup>
  </NumberInput>
</FormField>
