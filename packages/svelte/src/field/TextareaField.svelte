<!-- A textarea that grows with its text. -->
<script lang="ts">
  import { Textarea } from "@ui-sdk/svelte/textarea";
  import type { ComponentProps } from "svelte";

  import FormField from "./FormField.svelte";
  import { splitFrame, type FrameProps } from "./frame.ts";

  let {
    value = $bindable(),
    ...props
  }: FrameProps & ComponentProps<typeof Textarea> = $props();

  const parts = $derived(splitFrame(props));
</script>

<FormField {...parts.frame}><Textarea bind:value {...parts.control} /></FormField>
