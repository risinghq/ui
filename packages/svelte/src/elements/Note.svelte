<script lang="ts">
  import Content from "../shared/Content.svelte";
  import { tone, type Tone } from "../shared/tone.ts";
  import type { Attrs, Child } from "../types.ts";

  let {
    tone: t,
    title,
    children,
    ...rest
  }: Omit<Attrs, "title"> & { tone?: Tone; title?: Child } = $props();
</script>

<div role="note" {...rest} data-slot="note" data-tone={tone(t)}>
  {#if title}<strong><Content value={title} /></strong>{/if}
  <p>{@render children?.()}</p>
</div>
