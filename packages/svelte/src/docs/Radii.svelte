<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A tile in each component radius.
-->
<script lang="ts">
  import { BRAND_RADII } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";
</script>

<ul class="ui-brand-tiles">
  {#each BRAND_RADII as radius}<li style:--tile-radius={`var(--${radius})`}>
      <code>{radius}</code>
    </li>{/each}
</ul>
