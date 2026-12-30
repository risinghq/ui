// Written by scripts/svelte-from-solid.ts from packages/solid/src/bare/accordion.tsx. Change that file and run `bun run svelte`.
import * as base from "@ui-sdk/svelte/accordion";

import { bare } from "./bare.ts";

export const AccordionRoot = bare(base.Accordion);
export const AccordionItem = bare(base.AccordionItem);
export const AccordionHeader = bare(base.AccordionHeader);
export const AccordionTrigger = bare(base.AccordionTrigger);
export const AccordionPanel = bare(base.AccordionPanel);
