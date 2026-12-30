<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/layout.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { ToolbarProps } from "./shared.ts";

  const props: ToolbarProps = $props();

  const rest = omit(props, "class", "end", "children");
</script>

<div {...rest} class={["ui-toolbar", props.class]}>
  {@render draw(props.children)}{#if props.end}<div class="ui-toolbar-end">
      {@render draw(props.end)}
    </div>{/if}
</div>
