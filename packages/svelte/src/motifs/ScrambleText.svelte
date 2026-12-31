<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Text that resolves out of random glyphs each time it changes, as a caption
does when its scene changes. The first render is still, and assistive tech
reads only the final text.
-->
<script lang="ts">
  import { scramble } from "@risinghq/ui/scramble";

  import { createSignal, createEffect, ref } from "../part.ts";
  import type { ScrambleTextProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/marquee.css";
  import "@risinghq/ui/theme/motifs.css";

  const props: ScrambleTextProps = $props();

  const [value, setValue] = createSignal<HTMLElement>();
  let first = true;
  createEffect(
    () => ({ el: value(), duration: props.duration }),
    ({ el, duration }) => {
      if (!el) return undefined;
      if (first) {
        first = false;
        return undefined;
      }
      return scramble(el, el.textContent ?? "", { duration });
    },
  );
</script>

<span data-slot="scramble" class={props.class}
  ><span data-slot="visually-hidden">{props.text}</span
  >{#if props.text}{#key props.text}{const text = $derived(props.text!)}<span
        data-slot="scramble-value"
        aria-hidden="true"
        {@attach ref(setValue)}>{text}</span
      >{/key}{/if}</span
>
