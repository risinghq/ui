<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { MenuEntry } from "@risinghq/ui/menu";
  import { isSeparator, isGroup } from "@risinghq/ui/options";

  import Group from "./Group.svelte";
  import Item from "./Item.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/menu.css";
  import "@risinghq/ui/theme/overlay.css";

  const props: { entry: MenuEntry } = $props();

  const entry = props.entry;
</script>

{#if isGroup(entry)}<Group group={entry}
  ></Group>{:else}{#if isSeparator(entry)}<hr
      data-slot="menu-separator"
    />{:else}<Item item={entry}></Item>{/if}{/if}
