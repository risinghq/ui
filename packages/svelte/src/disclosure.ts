// Written by scripts/svelte-from-solid.ts from packages/solid/src/disclosure.tsx. Change that file and run `bun run svelte`.

export { default as Tabs } from "./disclosure/Tabs.svelte";
export { default as Collapsible } from "./disclosure/Collapsible.svelte";
export {
  type TabsVariant,
  type TabItem,
  type TabsProps,
  type CollapsibleProps,
} from "./disclosure/shared.ts";
export {
  Accordion,
  type AccordionItemData,
  type AccordionProps,
  type AccordionVariant,
} from "./accordion.ts";
