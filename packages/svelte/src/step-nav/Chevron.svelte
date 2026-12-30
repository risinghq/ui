<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/step-nav.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import "@risinghq/ui/theme/step-nav.css";

  const props: { path: string } = $props();
</script>

<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="3.4"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"><path d={props.path}></path></svg
>
