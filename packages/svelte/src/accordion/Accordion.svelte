<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { withBound } from "../part.ts";
  import AccordionHeader from "./AccordionHeader.svelte";
  import AccordionItem from "./AccordionItem.svelte";
  import AccordionPanel from "./AccordionPanel.svelte";
  import AccordionRoot from "./AccordionRoot.svelte";
  import AccordionTrigger from "./AccordionTrigger.svelte";
  import type { AccordionProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/accordion.css";
  import "@risinghq/ui/theme/accordion-cards.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: AccordionProps = $props();
  const partProps = withBound<AccordionProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });
</script>

<AccordionRoot
  variant={partProps.variant}
  bind:value={() => partProps.value, () => {}}
  defaultValue={partProps.defaultValue}
  onValueChange={(value) => partProps.onValueChange?.(value)}
  multiple={partProps.multiple}
  >{#each partProps.items as item (item.value)}<AccordionItem value={item.value}
      ><AccordionHeader
        ><AccordionTrigger leading={item.leading} icon={partProps.icon}
          >{@render draw(item.title)}</AccordionTrigger
        ></AccordionHeader
      ><AccordionPanel>{@render draw(item.content)}</AccordionPanel
      ></AccordionItem
    >{/each}</AccordionRoot
>
