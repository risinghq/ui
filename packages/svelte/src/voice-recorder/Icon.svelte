<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/voice-recorder.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import "@risinghq/ui/theme/letters.css";
  import "@risinghq/ui/theme/voice-recorder.css";

  const props: { name?: string; d: string; filled?: boolean } = $props();
</script>

<svg
  data-icon={props.name}
  viewBox="0 0 24 24"
  fill={props.filled ? "currentColor" : "none"}
  stroke="currentColor"
  stroke-width="3.2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"><path d={props.d}></path></svg
>
