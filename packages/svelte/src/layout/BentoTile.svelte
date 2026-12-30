<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/layout.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { BentoTileProps } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/form.css";

  const props: BentoTileProps = $props();

  const rest = omit(props, "span", "rows");
</script>

<div
  {...omit(rest, "children")}
  data-span={props.span === 2 ? undefined : props.span}
  data-rows={props.rows === 2 ? 2 : undefined}
>
  {@render draw(rest.children)}
</div>
