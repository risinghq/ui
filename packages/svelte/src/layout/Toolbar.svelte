<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/layout.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { ToolbarProps } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/form.css";

  const props: ToolbarProps = $props();

  const rest = omit(props, "class", "end", "children");
</script>

<div {...rest} class={["ui-toolbar", props.class]}>
  {@render draw(props.children)}{#if props.end}{const end = $derived(
      props.end!,
    )}
    <div class="ui-toolbar-end">{@render draw(end)}</div>{/if}
</div>
