<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chart.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Values over an ordered axis, such as time. Several series get direct labels
at their ends; `highlight` greys every series but one.
-->
<script lang="ts">
  import Chart from "./Chart.svelte";
  import type { LineChartProps } from "./shared.ts";

  import "@risinghq/ui/theme/charts.css";

  const props: LineChartProps = $props();
</script>

<Chart {...props} kind="line"></Chart>
