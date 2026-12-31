<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/layout.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The title block that opens a page, with its actions.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { HeaderProps } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/form.css";

  const props: HeaderProps & { divided?: boolean } = $props();

  const rest = omit(
    props,
    "class",
    "title",
    "description",
    "actions",
    "divided",
  );
</script>

<header
  {...omit(rest, "children")}
  class={["ui-page-header", props.class]}
  data-divided={props.divided ? "" : undefined}
>
  <div>
    <h1>{@render draw(props.title)}</h1>
    {#if props.description}{const description = $derived(props.description!)}
      <p>{@render draw(description)}</p>{/if}
  </div>
  {#if props.actions}{const actions = $derived(props.actions!)}
    <div>{@render draw(actions)}</div>{/if}
</header>
