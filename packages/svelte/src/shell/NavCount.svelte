<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
How many things wait behind a link. Nothing shows for none. The space
keeps the name and the number apart when they are read aloud.
-->
<script lang="ts">
  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: { count?: number } = $props();
</script>

{#if (props.count ?? 0) > 0}{" "}<span data-slot="nav-count"
    >{(props.count ?? 0) > 99 ? "99+" : props.count}</span
  >{/if}
