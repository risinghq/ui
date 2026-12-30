<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { TabBarLinkProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: TabBarLinkProps = $props();

  const rest = omit(props, "icon", "current", "children");
</script>

<a aria-current={props.current ? "page" : undefined} {...rest}
  >{@render draw(props.icon)}{@render draw(props.children)}</a
>
