<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Cycles through words in place. Assistive tech reads the whole list once.
-->
<script lang="ts">
  import { rotator } from "@risinghq/ui/rotator";

  import { createMemo, createSignal, createEffect, ref } from "../part.ts";
  import type { WordRotatorProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/marquee.css";
  import "@risinghq/ui/theme/motifs.css";

  const props: WordRotatorProps = $props();

  const words = createMemo(() => props.words);
  const [root, setRoot] = createSignal<HTMLElement>();
  // rotator() reads the words once, so a new list re-attaches it.
  createEffect(
    () => ({
      el: root(),
      words: words().join("\n"),
      interval: props.interval,
      cues: props.cues,
      media: props.media,
    }),
    ({ el, interval, cues, media }) => {
      if (!el) return undefined;
      if (!cues) return rotator(el, interval);
      return media ? rotator(el, { media, cues }) : undefined;
    },
  );
</script>

<span data-slot="rotator" class={props.class} {@attach ref(setRoot)}
  ><span data-slot="visually-hidden">{words().join(", ")}</span><span
    data-slot="rotator-track"
    aria-hidden="true"
    >{#each words() as word, i}<span
        data-slot="rotator-word"
        data-current={i === 0 ? "" : undefined}>{word}</span
      >{/each}</span
  ></span
>
