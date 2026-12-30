<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: Attrs<HTMLElement> = $props();

  const rest = omit(props, "class");
</script>

<main
  id="main"
  {...omit(rest, "children")}
  class={["ui-app-main", props.class]}
>
  {@render draw(rest.children)}
</main>
