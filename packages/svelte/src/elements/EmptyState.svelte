<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { EmptyStateProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: EmptyStateProps = $props();

  const rest = omit(props, "icon", "title", "description", "actions");
</script>

<div {...omit(rest, "children")} data-slot="empty">
  {#if props.icon}<div data-slot="empty-icon">
      {@render draw(props.icon)}
    </div>{/if}
  <h3 data-slot="empty-title">{@render draw(props.title)}</h3>
  {#if props.description}<p data-slot="empty-description">
      {@render draw(props.description)}
    </p>{/if}{#if props.actions}<div data-slot="empty-actions">
      {@render draw(props.actions)}
    </div>{/if}
</div>
