<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/section.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The text column of a section: eyebrow, heading, lead and actions.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { CopyProps } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";

  const props: CopyProps = $props();

  const rest = omit(props, "align");
</script>

<div
  {...omit(rest, "children")}
  data-slot="copy"
  data-align={props.align === "center" ? "center" : undefined}
>
  {@render draw(rest.children)}
</div>
