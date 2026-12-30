<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Icon } from "../icon.ts";
  import type { Glyph } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/art.css";

  const props: { glyph: Glyph } = $props();
</script>

{#if typeof props.glyph === "string"}{props.glyph}{:else}<Icon
    icon={props.glyph}
  ></Icon>{/if}
