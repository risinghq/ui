<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The accent, neutral and chart scales, one swatch per step.
-->
<script lang="ts">
  import { BRAND_SCALES } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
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
