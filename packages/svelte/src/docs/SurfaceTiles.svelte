<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A tile in each surface material.
-->
<script lang="ts">
  import { BRAND_SURFACES } from "./shared.ts";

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
  {#each BRAND_SURFACES as surface}<li data-surface={surface}>
      <code>{surface}</code>
    </li>{/each}
</ul>
