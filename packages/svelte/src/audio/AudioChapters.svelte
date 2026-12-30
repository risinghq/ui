<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/audio.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The recording's chapters. The one being heard is aria-current.
-->
<script lang="ts">
  import { clock } from "@risinghq/ui/audio";

  import AudioJump from "./AudioJump.svelte";
  import type { Chapter } from "./shared.ts";

  import "@risinghq/ui/theme/audio.css";

  const props: { chapters: Chapter[] } = $props();
</script>

<ol data-slot="audio-chapters" data-cues="">
  {#each props.chapters as c (c)}<li>
      <AudioJump at={c.at}
        ><span data-slot="audio-stamp">{clock(c.at)}</span>{c.title}</AudioJump
      >
    </li>{/each}
</ol>
