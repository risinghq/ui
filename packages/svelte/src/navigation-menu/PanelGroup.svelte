<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/navigation-menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import PanelLinks from "./PanelLinks.svelte";
  import type { NavigationGroup } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/navigation-menu.css";

  const props: NavigationGroup = $props();

  const id = $props.id();
</script>

<div data-slot="navigation-menu-group">
  <div data-slot="navigation-menu-group-label" {id}>
    {@render draw(props.label)}
  </div>
  <PanelLinks links={props.links} labelledby={id}></PanelLinks>
</div>
