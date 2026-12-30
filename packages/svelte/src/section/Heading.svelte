<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/section.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { omit } from "../part.svelte.ts";
  import { sizes, type HeadingProps } from "./shared.ts";

  const props: HeadingProps = $props();

  const rest = omit(props, "level", "size");
</script>

<svelte:element
  this={`h${props.level ?? 2}`}
  {...omit(rest, "children")}
  data-slot="heading"
  data-size={props.size ?? sizes[props.level ?? 2]}
></svelte:element>
