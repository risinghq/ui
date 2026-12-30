<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A row that slides in a loop and pauses under the pointer or focus. The
children render twice; the copy, hidden from assistive tech and focus,
closes the loop. Under reduced motion the row holds still and scrolls.
-->
<script lang="ts">
  import { MarqueeRow, type MarqueeProps } from "../marquee/row.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/marquee.css";
  import "@risinghq/ui/theme/motifs.css";

  const props: MarqueeProps = $props();
</script>

<MarqueeRow {...props}></MarqueeRow>
