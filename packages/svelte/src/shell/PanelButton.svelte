<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Opens and closes a foldable Panel. Name the panel's content in its text.
-->
<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";

  const props: HTMLButtonAttributes = $props();
</script>

<button
  data-slot="button"
  data-variant="ghost"
  data-size="sm"
  type="button"
  {...omit(props, "children")}
  data-panel-toggle="">{@render draw(props.children)}</button
>
