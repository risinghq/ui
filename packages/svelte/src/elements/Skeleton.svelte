<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
One line of placeholder; size it with style or a class.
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

  const props: Attrs<HTMLSpanElement> = $props();
</script>

<span aria-hidden="true" {...omit(props, "children")} data-slot="skeleton"
  >{@render draw(props.children)}</span
>
