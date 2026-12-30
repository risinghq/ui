<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Opens the sidebar or the site links as a sheet, below 48rem.
-->
<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  import { omit } from "../part.svelte.ts";
  import MenuIcon from "./MenuIcon.svelte";

  const props: HTMLButtonAttributes = $props();
</script>

<button
  type="button"
  aria-expanded="false"
  aria-label="Menu"
  {...omit(props, "children")}
  data-nav-toggle=""><MenuIcon></MenuIcon></button
>
