<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/run-card.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import type { RunFact } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/menu.css";
  import "@risinghq/ui/theme/tooltip.css";
  import "@risinghq/ui/theme/run-card.css";

  const props: RunFact = $props();
</script>

<div data-slot="run-card-fact">
  <dt>{props.label}</dt>
  <dd>{@render draw(props.icon)}{@render draw(props.value)}</dd>
</div>
