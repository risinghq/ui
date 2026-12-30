<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/window.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { createSignal } from "../part.ts";
  import PresentWindow from "./PresentWindow.svelte";
  import type { WindowProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/overlay.css";

  const props: WindowProps = $props();

  const [isPresent, setPresent] = createSignal(false);
</script>

{#if props.isOpen || isPresent()}<PresentWindow
    {...props}
    onPresent={setPresent}
  ></PresentWindow>{/if}
