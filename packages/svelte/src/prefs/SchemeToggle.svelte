<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/prefs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Switches between light and dark. The icon is the scheme it switches to.
-->
<script lang="ts">
  import { toggleScheme, centreOf } from "@risinghq/ui/theme/prefs";

  import { useWords } from "../words.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/scheme-toggle.css";

  const props: { label?: string } = $props();

  const words = useWords();
</script>

<button
  data-slot="button"
  data-variant="ghost"
  data-size="sm"
  data-scheme-toggle=""
  type="button"
  aria-label={props.label ?? words.toggleScheme}
  onclick={(event) => toggleScheme(centreOf(event.currentTarget))}
  ><svg
    viewBox="0 0 16 16"
    fill="none"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    ><path
      data-moon=""
      d="M13.5 9.6A5.75 5.75 0 1 1 6.4 2.5a4.6 4.6 0 0 0 7.1 7.1z"
    ></path><path
      data-sun=""
      d="M8 5.25a2.75 2.75 0 1 0 0 5.5a2.75 2.75 0 1 0 0-5.5M8 1.25v1.5M8 13.25v1.5M1.25 8h1.5M13.25 8h1.5M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1"
    ></path></svg
  ></button
>
