<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A dot per easing token that crosses its track on hover or focus.
-->
<script lang="ts">
  import { BRAND_EASES } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";

  const props: { names?: string[] } = $props();
</script>

<ul class="ui-brand-motion" tabindex="0" aria-label="Easing curves">
  {#each props.names ?? BRAND_EASES as ease}<li
      style:--track-ease={`var(--${ease})`}
    >
      <code>{ease}</code>
    </li>{/each}
</ul>
