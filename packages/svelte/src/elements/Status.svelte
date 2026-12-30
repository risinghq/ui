<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A coloured dot before a short label.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import { tone, type BadgeProps } from "./shared.ts";

  const props: BadgeProps = $props();

  const rest = omit(props, "tone");
</script>

<span
  {...omit(rest, "children")}
  data-slot="status"
  data-tone={tone(props.tone)}>{@render draw(rest.children)}</span
>
