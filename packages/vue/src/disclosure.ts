// Tabs, accordion and collapsible on @ui-sdk built from data, painted by the
// theme's components.css.

import "@risinghq/ui/theme/components.css";
import {
  Accordion as BaseAccordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/vue/accordion";
import {
  Collapsible as BaseCollapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/vue/collapsible";
import {
  Tabs as BaseTabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/vue/tabs";
import { h } from "vue";

import { component, type Child } from "./component.ts";

export type TabItem = {
  value: string;
  label: Child;
  content: Child;
};

export type TabsProps = {
  items: TabItem[];
  /** Names the tab list for assistive technology. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | null) => void;
  orientation?: "horizontal" | "vertical";
};

export const Tabs = component<TabsProps>(
  ({ items, label, defaultValue, ...tabs }) =>
    h(
      BaseTabs,
      { ...tabs, defaultValue: defaultValue ?? items[0]?.value },
      () => [
        h(TabsList, { "aria-label": label }, () =>
          items.map((item) =>
            h(TabsTab, { key: item.value, value: item.value }, () => [
              item.label,
            ]),
          ),
        ),
        ...items.map((item) =>
          h(TabsPanel, { key: item.value, value: item.value }, () => [
            item.content,
          ]),
        ),
      ],
    ),
);

export type AccordionItemData = {
  value: string;
  title: Child;
  content: Child;
};

export type AccordionProps = {
  items: AccordionItemData[];
  /** Lets more than one item stay open. */
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export const Accordion = component<AccordionProps>(
  ({ items, ...accordion }) =>
    h(BaseAccordion, accordion, () =>
      items.map((item) =>
        h(AccordionItem, { key: item.value, value: item.value }, () => [
          h(AccordionHeader, () => [h(AccordionTrigger, () => [item.title])]),
          h(AccordionPanel, () => [item.content]),
        ]),
      ),
    ),
  ["multiple"],
);

export type CollapsibleProps = {
  title: Child;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export const Collapsible = component<CollapsibleProps>(
  ({ title, ...collapsible }, { slots }) =>
    h(BaseCollapsible, collapsible, () => [
      h(CollapsibleTrigger, () => [title]),
      h(CollapsiblePanel, () => slots.default?.()),
    ]),
);
