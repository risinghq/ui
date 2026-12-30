<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A field box that holds an input with text, icons or buttons beside it.
-->
<script lang="ts">
  import { focusInput } from "@risinghq/ui/field";

  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { InputGroupProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  const props: InputGroupProps = $props();
</script>

<div
  {...omit(props, "children")}
  data-slot="input-group"
  onmousedown={focusInput}
>
  {@render draw(props.children)}
</div>
