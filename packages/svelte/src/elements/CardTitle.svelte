<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { CardTitleProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: CardTitleProps = $props();

  const rest = omit(props, "level");
</script>

<svelte:element
  this={`h${props.level ?? 3}`}
  {...omit(rest, "children")}
  data-slot="card-title">{@render draw(rest.children)}</svelte:element
>
