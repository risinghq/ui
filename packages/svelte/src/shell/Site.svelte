<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The marketing frame: a SiteHeader, a <main> that fills the window, and a
SiteFooter. Set data-context="site" on <html> beside it.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: Attrs<HTMLDivElement> = $props();

  const rest = omit(props, "class");
</script>

<div {...omit(rest, "children")} class={["ui-site", props.class]}>
  {@render draw(rest.children)}
</div>
