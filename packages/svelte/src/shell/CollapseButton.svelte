<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Folds the sidebar to its rail and back, from 48rem.
-->
<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  import { omit } from "../part.ts";
  import { useWords } from "../words.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: HTMLButtonAttributes = $props();

  const words = useWords();
</script>

<button
  data-slot="button"
  data-variant="ghost"
  data-size="sm"
  type="button"
  aria-label={words.collapseSidebar}
  {...omit(props, "children")}
  data-nav-collapse=""
  ><svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    aria-hidden="true"
    ><rect x="1.5" y="2.5" width="13" height="11" rx="1.5"></rect><path
      d="M6 2.5v11"
    ></path></svg
  ></button
>
