<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { SidebarProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: SidebarProps = $props();

  const words = useWords();
  const rest = omit(props, "class", "resizable");
</script>

<nav
  aria-label={words.main}
  {...omit(rest, "children")}
  class={["ui-app-sidebar", props.class]}
>
  {@render draw(rest.children)}
</nav>
{#if props.resizable}<div
    class="ui-app-sidebar-handle"
    role="separator"
    tabindex="0"
    aria-orientation="vertical"
    aria-label={words.resizeSidebar}
  ></div>{/if}
