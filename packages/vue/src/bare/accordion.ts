// Written by scripts/vue-from-solid.ts from packages/solid/src/bare/accordion.tsx.
// Change that file and run `bun run vue`.

// The accordion's parts with their behaviour and no look: this module loads no
// CSS, and no kit rule selects a part it renders.

import * as base from "@ui-sdk/vue/accordion";

import { bare } from "./bare.ts";

export const AccordionRoot = bare(base.Accordion);
export const AccordionItem = bare(base.AccordionItem);
export const AccordionHeader = bare(base.AccordionHeader);
export const AccordionTrigger = bare(base.AccordionTrigger);
export const AccordionPanel = bare(base.AccordionPanel);
