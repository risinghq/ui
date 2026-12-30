<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/layout.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { ColumnsProps } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/form.css";

  const props: ColumnsProps = $props();

  const rest = omit(props, "class", "count");
</script>

<div
  {...omit(rest, "children")}
  class={["ui-columns", props.class]}
  data-columns={props.count === 2 ? undefined : props.count}
>
  {@render draw(rest.children)}
</div>
