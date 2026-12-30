<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/dialog.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Closes the dialog around it, unless its click handler prevents that.
-->
<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";

  import "@risinghq/ui/theme/dialog.css";

  const props: HTMLButtonAttributes = $props();
</script>

<button type="button" {...omit(props, "children")} data-slot="dialog-close"
  >{@render draw(props.children)}</button
>
