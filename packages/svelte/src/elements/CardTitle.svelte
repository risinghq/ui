<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { omit } from "../part.svelte.ts";
  import type { CardTitleProps } from "./shared.ts";

  const props: CardTitleProps = $props();

  const rest = omit(props, "level");
</script>

<svelte:element
  this={`h${props.level ?? 3}`}
  {...omit(rest, "children")}
  data-slot="card-title"
></svelte:element>
