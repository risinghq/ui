<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The page-wide bar above an AppShell in the page frame. It leads with the
menu button that opens the sidebar on narrow screens.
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

  const props: Attrs<HTMLElement> = $props();

  const rest = omit(props, "class", "children");
</script>

<header {...rest} class={["ui-app-header", props.class]}>
  <MenuButton class="ui-app-menu"></MenuButton>{@render draw(props.children)}
</header>
