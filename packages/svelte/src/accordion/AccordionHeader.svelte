<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { useContext, omit } from "../part.ts";
  import { ItemContext, stateOf, type AccordionHeaderProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/accordion.css";
  import "@risinghq/ui/theme/accordion-cards.css";

  const props: AccordionHeaderProps = $props();

  const item = useContext(ItemContext);
</script>

<h3
  {...omit(props, "children")}
  data-slot="accordion-header"
  {...stateOf(item)}
>
  {@render draw(props.children)}
</h3>
