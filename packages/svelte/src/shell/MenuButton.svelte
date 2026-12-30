<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Opens the sidebar or the site links as a sheet, below 48rem.
-->
<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  import { omit } from "../part.ts";
  import { useWords } from "../words.ts";
  import MenuIcon from "./MenuIcon.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: HTMLButtonAttributes = $props();

  const words = useWords();
</script>

<button
  type="button"
  aria-expanded="false"
  aria-label={words.menu}
  {...omit(props, "children")}
  data-nav-toggle=""><MenuIcon></MenuIcon></button
>
