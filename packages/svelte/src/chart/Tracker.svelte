<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chart.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A row of periods coloured by state, such as daily uptime.
-->
<script lang="ts">
  import { omit } from "../part.ts";
  import type { TrackerProps } from "./shared.ts";

  import "@risinghq/ui/theme/charts.css";

  const props: TrackerProps = $props();

  const rest = omit(props, "items", "label");
</script>

<div
  {...omit(rest, "children")}
  data-slot="tracker"
  role="img"
  aria-label={props.label}
>
  {#each props.items as item (item)}<span
      data-tone={item.tone}
      title={item.label}
    ></span>{/each}
</div>
