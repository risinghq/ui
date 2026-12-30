<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/fade/parts.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { ButtonProps } from "./shared.ts";
  import Step from "./Step.svelte";

  const props: ButtonProps = $props();
</script>

<Step {...props} step={-1}></Step>
