<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/audio.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
What was said, turn by turn. Each turn's time plays from there.
-->
<script lang="ts">
  import { clock } from "@risinghq/ui/audio";

  import AudioJump from "./AudioJump.svelte";
  import type { Turn } from "./shared.ts";

  import "@risinghq/ui/theme/audio.css";

  const props: { turns: Turn[] } = $props();
</script>

<div data-slot="audio-transcript" data-cues="">
  {#each props.turns as t (t)}<div data-slot="audio-turn">
      <AudioJump at={t.at} label={`Play from ${clock(t.at)}`}
        >{clock(t.at)}</AudioJump
      >
      <p><strong>{t.who}</strong> {t.text}</p>
    </div>{/each}
</div>
