<!-- A labelled one-time code input, its slots split into groups. -->
<script lang="ts">
  import {
    OTPInput,
    OTPInputGroup,
    OTPInputSeparator,
    OTPInputSlot,
  } from "@ui-sdk/svelte/otp-input";
  import type { ComponentProps } from "svelte";

  import FormField from "./FormField.svelte";
  import { splitFrame, type FrameProps } from "./frame.ts";

  let {
    value = $bindable(),
    length = 6,
    group = 3,
    ...props
  }: FrameProps &
    Partial<ComponentProps<typeof OTPInput>> & {
      /** How many characters the code has. Defaults to 6. */
      length?: number;
      /** Slots per group; a separator sits between groups. Defaults to 3. */
      group?: number;
    } = $props();

  const parts = $derived(splitFrame(props));

  /** Slot indexes 0..length-1 in runs of `group`. */
  const runs = $derived.by(() => {
    const out: number[][] = [];
    for (let start = 0; start < length; start += group) {
      out.push(
        Array.from({ length: Math.min(group, length - start) }, (_, i) => start + i),
      );
    }
    return out;
  });
</script>

<FormField {...parts.frame}>
  <OTPInput
    bind:value
    {...parts.control}
    maxLength={length}
    name={parts.frame.name}
    disabled={parts.frame.disabled}
  >
    {#each runs as run, i (run[0])}
      {#if i > 0}<OTPInputSeparator />{/if}
      <OTPInputGroup>
        {#each run as index (index)}<OTPInputSlot {index} />{/each}
      </OTPInputGroup>
    {/each}
  </OTPInput>
</FormField>
