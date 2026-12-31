<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A number that counts up once it is on screen. The page renders the final
value, which is what assistive tech and a reader with motion off get.
-->
<script lang="ts">
  import { ticker } from "@risinghq/ui/ticker";

  import { createMemo, createSignal, createEffect, ref } from "../part.ts";
  import type { NumberTickerProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/marquee.css";
  import "@risinghq/ui/theme/motifs.css";

  const props: NumberTickerProps = $props();

  const formatter = createMemo(
    () => new Intl.NumberFormat(props.locale ?? "en-US", props.format),
  );
  const text = createMemo(() => formatter().format(props.value));
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(
    () => ({
      el: root(),
      value: props.value,
      from: props.from,
      duration: props.duration,
      format: formatter(),
    }),
    ({ el, value, ...options }) =>
      el ? ticker(el, value, options) : undefined,
  );
</script>

{#if text()}{#key text()}{const value = $derived(text()!)}<span
      data-slot="ticker"
      class={props.class}
      {@attach ref(setRoot)}
      ><span data-slot="visually-hidden">{value}</span><span
        data-slot="ticker-value"
        aria-hidden="true">{value}</span
      ></span
    >{/key}{/if}
