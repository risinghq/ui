<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/layout.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Cards whose title, body and footer rows line up across each grid row.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/form.css";

  const props: Attrs<HTMLDivElement> = $props();

  const rest = omit(props, "class");
</script>

<div {...omit(rest, "children")} class={["ui-card-grid", props.class]}>
  {@render draw(rest.children)}
</div>
