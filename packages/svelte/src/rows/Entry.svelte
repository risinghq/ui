<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/rows.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { ListEntry } from "@risinghq/ui/match";
  import { isSeparator, isGroup } from "@risinghq/ui/options";

  import Group from "./Group.svelte";
  import Row from "./Row.svelte";
  import type { Look } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/rows.css";

  const props: Look & { entry: ListEntry } = $props();

  const entry = props.entry;
</script>

{#if isGroup(entry)}<Group
    group={entry}
    picked={props.picked}
    isApple={props.isApple}
  ></Group>{:else}{#if isSeparator(entry)}<div
      role="presentation"
      data-slot="row-separator"
    ></div>{:else}<Row
      item={entry}
      picked={props.picked}
      isApple={props.isApple}
    ></Row>{/if}{/if}
