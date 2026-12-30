<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { TabBarLinkProps } from "./shared.ts";

  const props: TabBarLinkProps = $props();

  const rest = omit(props, "icon", "current", "children");
</script>

<a aria-current={props.current ? "page" : undefined} {...rest}
  >{@render draw(props.icon)}{@render draw(props.children)}</a
>
