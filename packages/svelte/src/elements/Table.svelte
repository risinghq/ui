<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A table that scrolls sideways inside its own box when the page is narrow.
With `stack`, each row of a narrow table becomes label and value lines, and
each cell names its column in data-label. A cell with data-align="end"
right-aligns, for numbers.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: Attrs<HTMLTableElement> & { stack?: boolean } = $props();

  const rest = omit(props, "stack");
</script>

<div data-slot="table-container" data-stack={props.stack ? "" : undefined}>
  <table {...omit(rest, "children")} data-slot="table">
    {@render draw(rest.children)}
  </table>
</div>
