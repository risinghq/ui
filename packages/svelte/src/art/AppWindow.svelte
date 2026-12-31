<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { AppWindowProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/art.css";

  const props: AppWindowProps = $props();

  const rest = omit(props, "title", "actions", "dots", "children");
  const title = () => props.title;
  const actions = () => props.actions;
</script>

<div {...rest} data-slot="app-window">
  {#if title() || actions() || props.dots}<div data-slot="app-window-bar">
      {#if props.dots}<span data-slot="app-window-dots"></span>{/if}<span
        data-slot="app-window-title">{@render draw(title())}</span
      >{#if actions()}<span data-slot="app-window-actions"
          >{@render draw(actions())}</span
        >{/if}
    </div>{/if}{@render draw(props.children)}
</div>
