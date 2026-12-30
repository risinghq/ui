<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The first element of a page: a link past the header to `<main id="main">`.
It shows only while it holds focus. Children replace its label.
-->
<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements";

  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import { useWords } from "../words.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: HTMLAnchorAttributes = $props();

  const words = useWords();
  const rest = omit(props, "class", "children");
</script>

<a href="#main" {...rest} class={["ui-skip-link", props.class]}
  >{#if props.children != null}{@render draw(
      props.children,
    )}{:else}{words.skipToContent}{/if}</a
>
