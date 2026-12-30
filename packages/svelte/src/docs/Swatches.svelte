<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Colour roles as swatches, each painted from its custom property.
-->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/docs.css";

  const props: { roles: string[] } = $props();
</script>

<ul class="ui-swatches">
  {#each props.roles as role}<li style:--swatch={`var(--${role})`}>
      <code>{role}</code>
    </li>{/each}
</ul>
