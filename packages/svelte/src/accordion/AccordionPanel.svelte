<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { ClosingPanel } from "../panel.ts";
  import { useContext } from "../part.ts";
  import { ItemContext, stateOf, type AccordionPanelProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/accordion.css";
  import "@risinghq/ui/theme/accordion-cards.css";

  const props: AccordionPanelProps = $props();

  const item = useContext(ItemContext);
</script>

<ClosingPanel
  {...props}
  id={`${item.id}-panel`}
  role="region"
  data-slot="accordion-panel"
  aria-labelledby={`${item.id}-trigger`}
  {...stateOf(item)}
  isOpen={item.isOpen()}
  size="--accordion-panel-height"
  onFind={() => {
    if (!item.isOpen()) item.toggle();
  }}
></ClosingPanel>
