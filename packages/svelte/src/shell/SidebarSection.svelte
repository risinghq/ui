<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A titled group of SidebarLinks.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import type { SidebarSectionProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: SidebarSectionProps = $props();
</script>

<section>
  {#if props.title}{const title = $derived(props.title!)}
    <h2>{title}</h2>{/if}
  <ul>{@render draw(props.children)}</ul>
</section>
