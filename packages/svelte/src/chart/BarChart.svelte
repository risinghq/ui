<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chart.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Columns from zero, one group per label; several series share a group.
-->
<script lang="ts">
  import Chart from "./Chart.svelte";
  import type { ChartProps } from "./shared.ts";

  import "@risinghq/ui/theme/charts.css";

  const props: ChartProps = $props();
</script>

<Chart {...props} kind="bar"></Chart>
