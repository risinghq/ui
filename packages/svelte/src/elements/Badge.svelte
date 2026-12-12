<script lang="ts">
  import { tone, type Tone } from "../shared/tone.ts";
  import type { Attrs } from "../types.ts";

  let { tone: t, children, ...rest }: Attrs & { tone?: Tone } = $props();
</script>

<span {...rest} data-slot="badge" data-tone={tone(t)}>{@render children?.()}</span>
