<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/audio.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A button inside Audio that plays the recording from `at`.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import type { AudioJumpProps } from "./shared.ts";

  import "@risinghq/ui/theme/audio.css";

  const props: AudioJumpProps = $props();
</script>

<button
  type="button"
  data-at={props.at}
  aria-label={props.label}
  class={props.class}>{@render draw(props.children)}</button
>
