<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/measured-marquee.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Takes the props of Marquee, and repeats the children until they cover the
row, so a short list leaves no gap on a wide screen.
-->
<script lang="ts">
  import { marquee } from "@risinghq/ui/marquee";

  import { MarqueeRow } from "../marquee/row.ts";
  import { createSignal, createEffect, omit } from "../part.svelte.ts";
  import type { MeasuredMarqueeProps } from "./shared.ts";

  import "@risinghq/ui/theme/marquee.css";

  const props: MeasuredMarqueeProps = $props();

  const [root, setRoot] = createSignal<HTMLDivElement>();
  const [copies, setCopies] = createSignal(2);
  createEffect(
    () => ({ el: root(), speed: props.speed }),
    ({ el, speed }) =>
      el && marquee(el, { speed, onCopies: (n) => setCopies(n) }),
  );
</script>

<MarqueeRow {...omit(props, "speed")} copies={copies()} setRow={setRoot}
></MarqueeRow>
