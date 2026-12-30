<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit, useContext, provideContext } from "../part.ts";
  import {
    RootContext,
    type Item,
    ItemContext,
    stateOf,
    type AccordionItemProps,
  } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/accordion.css";
  import "@risinghq/ui/theme/accordion-cards.css";

  const props: AccordionItemProps = $props();

  const rest = omit(props, "value", "disabled", "children");
  const root = useContext(RootContext);
  const id = $props.id();
  const value = () => props.value ?? id;

  const item: Item = {
    id,
    isOpen: () => root.isOpen(value()),
    isDisabled: () => Boolean(props.disabled) || root.isDisabled(),
    toggle: () => root.toggle(value()),
  };
  provideContext(ItemContext, item);
</script>

<div {...rest} data-slot="accordion-item" {...stateOf(item)}>
  {@render draw(props.children)}
</div>
