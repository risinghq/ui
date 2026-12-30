<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chart.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A word-sized chart with no axes, as wide as its box. Set `--series` on it
for another colour.
-->
<script lang="ts">
  import { sparkline } from "@risinghq/ui/chart";

  import { omit, createMemo } from "../part.ts";
  import { f, type SparklineProps } from "./shared.ts";

  import "@risinghq/ui/theme/charts.css";

  const props: SparklineProps = $props();

  const rest = omit(props, "values", "kind", "reference", "label");
  const kind = () => props.kind ?? "line";
  const s = createMemo(() =>
    sparkline(props.values, props.reference, kind() === "bar" ? "bar" : "line"),
  );
</script>

<span
  {...omit(rest, "children")}
  data-slot="sparkline"
  role={props.label ? "img" : undefined}
  aria-label={props.label}
  aria-hidden={props.label ? undefined : "true"}
  ><svg viewBox="0 0 100 100" preserveAspectRatio="none"
    >{#if kind() !== "bar"}{#if kind() === "area"}<path
          data-slot="chart-area"
          d={s().area}
        ></path>{/if}<path data-slot="chart-line" d={s().d}
      ></path>{:else}{#each s().bars as b (b)}<rect
          x={f(b.x * 100)}
          width={f(b.width * 100)}
          y={f(100 - b.y1 * 100)}
          height={f((b.y1 - b.y0) * 100)}
        ></rect>{/each}{/if}</svg
  >{#if s().reference !== undefined}<span
      data-slot="chart-reference"
      style:--at={f(s().reference!)}
    ></span>{/if}{#if kind() !== "bar" && s().end}<span
      data-slot="chart-dot"
      style:--x={f(s().end!.x)}
      style:--y={f(s().end!.y)}
    ></span>{/if}</span
>
