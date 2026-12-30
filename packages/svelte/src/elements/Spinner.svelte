<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: Attrs<HTMLSpanElement> & { label?: string } = $props();

  const words = useWords();
  const rest = omit(props, "label");
</script>

<span
  role="status"
  aria-label={props.label ?? words.loading}
  {...omit(rest, "children")}
  data-slot="spinner">{@render draw(rest.children)}</span
>
