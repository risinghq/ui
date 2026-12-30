<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { SidebarLinkProps } from "./shared.ts";

  const props: SidebarLinkProps = $props();

  const rest = omit(props, "icon", "current", "items", "children");
</script>

<li>
  <a
    aria-current={props.current ? "page" : undefined}
    title={typeof props.children === "string" ? props.children : undefined}
    {...rest}>{@render draw(props.icon)}{@render draw(props.children)}</a
  >{#if props.items}<ul>{@render draw(props.items)}</ul>{/if}
</li>
