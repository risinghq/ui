<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/navigation-menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { Content } from "../content.ts";
  import { draw } from "../Draw.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/navigation-menu.css";

  const props: { icon: Content } = $props();

  const icon = () => props.icon;
</script>

{#if icon()}<span data-slot="navigation-menu-icon" aria-hidden="true"
    >{@render draw(icon())}</span
  >{/if}
