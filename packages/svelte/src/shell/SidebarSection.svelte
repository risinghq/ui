<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A titled group of SidebarLinks.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import type { SidebarSectionProps } from "./shared.ts";

  const props: SidebarSectionProps = $props();
</script>

<section>
  {#if props.title}{@const title = props.title!}
    <h2>{title}</h2>{/if}
  <ul>{@render draw(props.children)}</ul>
</section>
