<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The phone's bottom tabs: three to five TabBarLinks, last inside AppShell.
They show under 48rem only.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { Attrs } from "./shared.ts";

  const props: Attrs<HTMLElement> = $props();

  const words = useWords();
  const rest = omit(props, "class");
</script>

<nav
  aria-label={words.tabs}
  {...omit(rest, "children")}
  class={["ui-app-tabbar", props.class]}
>
  {@render draw(rest.children)}
</nav>
