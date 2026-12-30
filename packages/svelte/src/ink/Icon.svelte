<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/ink.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import "@risinghq/ui/theme/ink.css";

  const props: { path: string } = $props();
</script>

<svg
  viewBox="0 0 16 16"
  width="18"
  height="18"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"><path d={props.path}></path></svg
>
