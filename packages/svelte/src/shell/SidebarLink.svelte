<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import NavCount from "./NavCount.svelte";
  import type { SidebarLinkProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: SidebarLinkProps = $props();

  const rest = omit(props, "icon", "current", "count", "items", "children");
  const label = () => props.children;
  const title = () => {
    const text = label();
    return typeof text === "string" ? text : undefined;
  };
</script>

<li>
  <a aria-current={props.current ? "page" : undefined} title={title()} {...rest}
    >{@render draw(props.icon)}{@render draw(label())}<NavCount
      count={props.count}
    ></NavCount></a
  >{#if props.items}{const items = $derived(props.items!)}
    <ul>{@render draw(items)}</ul>{/if}
</li>
