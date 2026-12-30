<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The bar pinned to the top of Main. It leads with the menu button, which
shows only while the sidebar is a sheet.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import MenuButton from "./MenuButton.svelte";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: Attrs<HTMLDivElement> = $props();

  const rest = omit(props, "class", "children");
</script>

<div {...rest} class={["ui-app-topbar", props.class]}>
  <MenuButton class="ui-app-menu"></MenuButton>{@render draw(props.children)}
</div>
