<script lang="ts">
  import {
    SegmentedControl as Base,
    SegmentedControlIndicator,
    SegmentedControlItem,
  } from "@ui-sdk/svelte/segmented-control";

  import FormField from "../field/FormField.svelte";
  import { splitFrame, type FrameProps } from "../field/frame.ts";
  import Content from "../shared/Content.svelte";
  import { toChoice, type OneOf } from "./choice.ts";

  let props: FrameProps &
    OneOf & {
      /** Names the control when the field has no visible label. */
      "aria-label"?: string;
    } = $props();

  const parts = $derived(splitFrame(props));
  const control = $derived.by(() => {
    const { options: _, value, defaultValue, ...rest } = parts.control;
    return { ...rest, value: value ?? undefined, defaultValue: defaultValue ?? undefined };
  });
</script>

<FormField {...parts.frame}>
  <Base {...control} disabled={parts.frame.disabled}>
    <SegmentedControlIndicator />
    {#each props.options.map(toChoice) as choice (choice.value)}
      <SegmentedControlItem value={choice.value} disabled={choice.disabled}>
        <Content value={choice.label} />
      </SegmentedControlItem>
    {/each}
  </Base>
</FormField>
