<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The accent, neutral and chart scales, one swatch per step.
-->
<script lang="ts">
  import { BRAND_SCALES } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";
</script>

{#each BRAND_SCALES as [name, steps]}<ol
    class="ui-brand-scale"
    aria-label={`${name} scale`}
  >
    {#each Array.from({ length: steps }, (_, i) => i + 1) as step}<li
        style:--swatch={`var(--${name}-${step})`}
      >
        <code>{step}</code>
      </li>{/each}
  </ol>{/each}
