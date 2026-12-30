<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements";

  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: HTMLAnchorAttributes = $props();

  const rest = omit(props, "class");
</script>

<a {...omit(rest, "children")} class={["ui-site-logo", props.class]}
  >{@render draw(rest.children)}</a
>
