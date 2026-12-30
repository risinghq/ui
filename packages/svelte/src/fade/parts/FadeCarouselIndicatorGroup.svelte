<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/fade/parts.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The dots. Arrow keys, Home and End move between them.
-->
<script lang="ts">
  import { pageForKey } from "@risinghq/ui/pages";

  import { draw } from "../../Draw.svelte";
  import { useContext, omit } from "../../part.svelte.ts";
  import { FadeContext, passed, type DivProps } from "./shared.ts";

  const props: DivProps = $props();

  const fade = useContext(FadeContext);
</script>

<div
  data-slot="carousel-indicator-group"
  role="tablist"
  {...omit(props, "children")}
  onkeydown={(event) => {
    if (!passed(props.onkeydown, event)) return;
    const row = event.currentTarget;
    const rtl = getComputedStyle(row).direction === "rtl";
    const next = pageForKey(event.key, fade.page(), fade.count(), rtl);
    if (next === undefined) return;
    event.preventDefault();
    fade.go(next);
    row
      .querySelector<HTMLElement>(
        `[aria-controls="${CSS.escape(`${fade.id}-${next}`)}"]`,
      )
      ?.focus();
  }}
>
  {@render draw(props.children)}
</div>
