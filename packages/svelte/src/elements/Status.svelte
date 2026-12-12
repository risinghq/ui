<!-- A coloured dot before a short label. -->
<script lang="ts">
  import { tone, type Tone } from "../shared/tone.ts";
  import type { Attrs } from "../types.ts";

  let { tone: t, children, ...rest }: Attrs & { tone?: Tone } = $props();
</script>

<span {...rest} data-slot="status" data-tone={tone(t)}>{@render children?.()}</span>
