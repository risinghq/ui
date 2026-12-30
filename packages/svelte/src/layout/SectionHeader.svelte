<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/layout.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The same shape one level down, with an h2.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { HeaderProps } from "./shared.ts";

  const props: HeaderProps = $props();

  const rest = omit(props, "class", "title", "description", "actions");
</script>

<header {...omit(rest, "children")} class={["ui-section-header", props.class]}>
  <div>
    <h2>{@render draw(props.title)}</h2>
    {#if props.description}<p>{@render draw(props.description)}</p>{/if}
  </div>
  {#if props.actions}<div>{@render draw(props.actions)}</div>{/if}
</header>
