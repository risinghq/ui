<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { MenuGroup } from "@risinghq/ui/menu";

  import { rowKey } from "../part.ts";
  import Item from "./Item.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/menu.css";
  import "@risinghq/ui/theme/overlay.css";

  const props: { group: MenuGroup } = $props();
</script>

<div role="group" data-slot="menu-group" aria-label={props.group.label}>
  <div data-slot="menu-group-label" aria-hidden="true">{props.group.label}</div>
  {#each props.group.items as item, place (rowKey(item, place))}<Item {item}
    ></Item>{/each}
</div>
