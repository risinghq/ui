<script lang="ts">
  import { Radio, RadioGroup as Base, RadioIndicator } from "@ui-sdk/svelte/radio";

  import FormField from "../field/FormField.svelte";
  import { splitFrame, type FrameProps } from "../field/frame.ts";
  import Content from "../shared/Content.svelte";
  import { toChoice, type OneOf } from "./choice.ts";

  let props: FrameProps & OneOf = $props();

  const parts = $derived(splitFrame(props));
  const group = $derived.by(() => {
    const { options: _, ...rest } = parts.control;
    return rest;
  });
</script>

<FormField {...parts.frame}>
  <Base {...group} disabled={parts.frame.disabled} name={parts.frame.name}>
    {#each props.options.map(toChoice) as choice (choice.value)}
      <label>
        <Radio value={choice.value} disabled={choice.disabled}><RadioIndicator /></Radio>
        <Content value={choice.label} />
      </label>
    {/each}
  </Base>
</FormField>
