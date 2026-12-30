<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import type { SidebarSectionProps } from "./shared.ts";

  const props: SidebarSectionProps = $props();
</script>

<section>
  <h2>{props.title}</h2>
  <ul>{@render draw(props.children)}</ul>
</section>
