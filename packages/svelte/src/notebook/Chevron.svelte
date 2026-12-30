<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/notebook.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import "@risinghq/ui/theme/notebook.css";

  const props: { d: string } = $props();
</script>

<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"><path d={props.d}></path></svg
>
