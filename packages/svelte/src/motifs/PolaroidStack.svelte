<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A fanned pile of polaroids that a pointer can drag apart and restack.
-->
<script lang="ts">
  import { polaroidStack, fanned } from "@risinghq/ui/polaroids";

  import { createMemo, createSignal, createEffect, ref, css } from "../part.ts";
  import { useWords } from "../words.ts";
  import Polaroid from "./Polaroid.svelte";
  import RestackIcon from "./RestackIcon.svelte";
  import type { PolaroidStackProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/marquee.css";
  import "@risinghq/ui/theme/motifs.css";

  const props: PolaroidStackProps = $props();

  const words = useWords();
  const photos = createMemo(() => props.photos);
  const [root, setRoot] = createSignal<HTMLElement>();
  // polaroidStack() reads the photos once, so a new list re-attaches it.
  createEffect(
    () => ({ el: root(), photos: photos() }),
    ({ el }) => (el ? polaroidStack(el) : undefined),
  );
</script>

<div
  data-slot="polaroid-stack"
  role="group"
  aria-label={props.label}
  class={props.class}
  {@attach ref(setRoot)}
>
  {#each photos() as photo, i (photo)}<Polaroid
      src={photo.src}
      alt={photo.alt}
      caption={photo.caption}
      style={css(fanned(i, photo))}
    ></Polaroid>{/each}<button
    type="button"
    data-slot="polaroid-restack"
    aria-label={words.putPhotosBack}
    hidden><RestackIcon></RestackIcon></button
  >
</div>
