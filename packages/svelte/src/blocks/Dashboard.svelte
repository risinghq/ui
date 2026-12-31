<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A page header, a strip of figures, then the page's own content.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { PageHeader } from "../layout.ts";
  import { omit, createMemo } from "../part.ts";
  import type { DashboardProps } from "./shared.ts";
  import StatRow from "./StatRow.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: DashboardProps = $props();

  const rest = omit(
    props,
    "class",
    "title",
    "description",
    "actions",
    "stats",
    "children",
  );
  const stats = createMemo(() => props.stats ?? []);
</script>

<div {...rest} data-slot="dashboard" class={props.class}>
  <PageHeader
    title={props.title}
    description={props.description}
    actions={props.actions}
  ></PageHeader>{#if stats().length}<StatRow stats={stats()}
    ></StatRow>{/if}{@render draw(props.children)}
</div>
