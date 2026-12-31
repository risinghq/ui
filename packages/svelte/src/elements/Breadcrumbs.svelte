<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The trail to the current page; the last crumb is the current one.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit, createMemo } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { Attrs, Crumb } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: Attrs<HTMLElement> & { items: readonly Crumb[] } = $props();

  const words = useWords();
  const rest = omit(props, "items");
  const items = createMemo(() => props.items);
</script>

<nav
  aria-label={words.breadcrumb}
  {...omit(rest, "children")}
  data-slot="breadcrumbs"
>
  <ol>
    {#each items() as item, i (item)}<li>
        <a
          href={item.href}
          aria-current={i === items().length - 1 ? "page" : undefined}
          >{@render draw(item.label)}</a
        >
      </li>{/each}
  </ol>
</nav>
