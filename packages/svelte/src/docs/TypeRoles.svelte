<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A sample line in each type role.
-->
<script lang="ts">
  import { BRAND_TYPE } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/docs.css";
</script>

<dl class="ui-brand-type">
  {#each BRAND_TYPE as [role, sample]}<dt>{role}</dt>
    <dd data-role={role}>{sample}</dd>{/each}
</dl>
