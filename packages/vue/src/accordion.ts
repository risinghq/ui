// Accordion on @ui-sdk, painted by the theme's accordion.css: the parts, and
// Accordion, which builds them from data.

import "@risinghq/ui/theme/components.css";
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Accordion as BaseRoot,
  AccordionTrigger as BaseTrigger,
} from "@ui-sdk/vue/accordion";
import { h } from "vue";

import { component, type Child, type PropsOf } from "./component.ts";

export { AccordionHeader, AccordionItem, AccordionPanel };

/** "ruled" draws a line between items. "cards" joins them in one card, and an
 * open item splits off into its own. */
export type AccordionVariant = "ruled" | "cards";

export type AccordionRootProps = PropsOf<typeof BaseRoot> & {
  /** "ruled" when absent. */
  variant?: AccordionVariant;
};

export const AccordionRoot = component<AccordionRootProps>(
  ({ variant, ...rest }, { slots }) =>
    h(
      BaseRoot,
      { "data-variant": variant === "cards" ? "cards" : undefined, ...rest },
      slots,
    ),
);

export type AccordionTriggerProps = PropsOf<typeof BaseTrigger> & {
  /** Drawn before the title, such as an icon. */
  leading?: Child;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: Child;
};

const decoration = (slot: string, content: Child) =>
  content
    ? h("span", { "data-slot": slot, "aria-hidden": "true" }, [content])
    : null;

export const AccordionTrigger = component<AccordionTriggerProps>(
  ({ leading, icon, ...rest }, { slots }) =>
    h(
      BaseTrigger,
      { "data-icon": icon === false ? "none" : undefined, ...rest },
      () => [
        decoration("accordion-leading", leading),
        slots.default?.(),
        decoration("accordion-icon", icon),
      ],
    ),
);

export type AccordionItemData = {
  value: string;
  title: Child;
  /** Drawn before the title, such as an icon. */
  leading?: Child;
  content: Child;
};

export type AccordionProps = {
  items: AccordionItemData[];
  variant?: AccordionVariant;
  /** Lets more than one item stay open. */
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Replaces the chevron of every item. `false` drops it. */
  icon?: Child;
};

export const Accordion = component<AccordionProps>(
  ({ items, icon, ...root }) =>
    h(AccordionRoot, root, () =>
      items.map((item) =>
        h(AccordionItem, { key: item.value, value: item.value }, () => [
          h(AccordionHeader, () => [
            h(AccordionTrigger, { leading: item.leading, icon }, () => [
              item.title,
            ]),
          ]),
          h(AccordionPanel, () => [item.content]),
        ]),
      ),
    ),
  ["multiple"],
);
