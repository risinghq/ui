// Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`.

export { default as AccordionRoot } from "./accordion/AccordionRoot.svelte";
export { default as AccordionTrigger } from "./accordion/AccordionTrigger.svelte";
export { default as Accordion } from "./accordion/Accordion.svelte";
export {
  type AccordionVariant,
  type AccordionRootProps,
  type AccordionTriggerProps,
  type AccordionItemData,
  type AccordionProps,
} from "./accordion/shared.ts";
export { AccordionHeader } from "@ui-sdk/svelte/accordion";
export { AccordionItem } from "@ui-sdk/svelte/accordion";
export { AccordionPanel } from "@ui-sdk/svelte/accordion";
