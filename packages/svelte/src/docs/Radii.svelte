<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A tile in each component radius.
-->
<script lang="ts">
  import { BRAND_RADII } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/docs.css";
</script>

<ul class="ui-brand-tiles">
  {#each BRAND_RADII as radius}<li style:--tile-radius={`var(--${radius})`}>
      <code>{radius}</code>
    </li>{/each}
</ul>
