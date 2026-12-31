<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/rows.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { ListGroup } from "@risinghq/ui/match";

  import { rowKey } from "../part.ts";
  import Entry from "./Entry.svelte";
  import type { Look } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/rows.css";

  const props: Look & { group: ListGroup } = $props();
</script>

<div role="group" data-slot="row-group" aria-label={props.group.label}>
  {#if props.group.label}<div data-slot="row-group-label" aria-hidden="true">
      {props.group.label}
    </div>{/if}{#each props.group.items as entry, place (rowKey(entry, place))}<Entry
      {entry}
      picked={props.picked}
      isApple={props.isApple}
    ></Entry>{/each}
</div>
