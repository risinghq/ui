<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { Attrs } from "./shared.ts";

  const props: Attrs<HTMLSpanElement> & { label?: string } = $props();

  const rest = omit(props, "label");
</script>

<span
  role="status"
  aria-label={props.label ?? "Loading"}
  {...omit(rest, "children")}
  data-slot="spinner">{@render draw(rest.children)}</span
>
