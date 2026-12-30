<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { Attrs, Description } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: Attrs<HTMLDListElement> & { items: readonly Description[] } =
    $props();

  const rest = omit(props, "items");
</script>

<dl {...omit(rest, "children")} data-slot="description-list">
  {#each props.items as item (item)}<div>
      <dt>{@render draw(item.term)}</dt>
      <dd>{@render draw(item.detail)}</dd>
    </div>{/each}
</dl>
