<!-- A slider in a field. The label and the current value share a row above
  the track. -->
<script lang="ts">
  import {
    Slider as Base,
    SliderControl,
    SliderIndicator,
    SliderThumb,
    SliderTrack,
    SliderValue,
  } from "@ui-sdk/svelte/slider";
  import type { ComponentProps } from "svelte";

  import FormField from "../field/FormField.svelte";
  import { splitFrame, type FrameProps } from "../field/frame.ts";

  let {
    value = $bindable(),
    "aria-label": ariaLabel,
    ...props
  }: FrameProps &
    ComponentProps<typeof Base> & {
      /** Names the thumb when the field has no visible label. */
      "aria-label"?: string;
    } = $props();

  const parts = $derived(splitFrame(props));
</script>

<FormField {...parts.frame}>
  <Base
    bind:value
    {...parts.control}
    name={parts.frame.name}
    disabled={parts.frame.disabled}
  >
    <SliderValue />
    <SliderControl>
      <SliderTrack>
        <SliderIndicator />
        <SliderThumb aria-label={ariaLabel} />
      </SliderTrack>
    </SliderControl>
  </Base>
</FormField>
