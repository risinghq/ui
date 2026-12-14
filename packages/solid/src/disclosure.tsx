// Tabs, accordion and collapsible on @ui-sdk built from data, painted by the
// theme's components.css.

import "@risinghq/ui/theme/components.css";
import { cycleTabs } from "@risinghq/ui/tabs";
import type { JSX } from "@solidjs/web";
import {
  Accordion as BaseAccordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/solid/accordion";
import {
  Collapsible as BaseCollapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/solid/collapsible";
import {
  Tabs as BaseTabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/solid/tabs";
import { For, createEffect, createSignal } from "solid-js";

export type TabItem = {
  value: string;
  label: JSX.Element;
  content: JSX.Element;
};

export type TabsProps = {
  items: TabItem[];
  /** Names the tab list for assistive technology. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | null) => void;
  orientation?: "horizontal" | "vertical";
  /**
   * Milliseconds each tab shows before the next is selected. Rotation holds
   * on hover and focus and stops once the reader picks a tab.
   */
  interval?: number;
};

export function Tabs(props: TabsProps) {
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(
    () => ({ el: root(), on: Boolean(props.interval) }),
    ({ el, on }) => (el && on ? cycleTabs(el) : undefined),
  );

  return (
    <BaseTabs
      value={props.value}
      defaultValue={props.defaultValue ?? props.items[0]?.value}
      onValueChange={(value) => props.onValueChange?.(value)}
      orientation={props.orientation}
      style={
        props.interval
          ? { "--tabs-interval": `${props.interval}ms` }
          : undefined
      }
      ref={setRoot}
    >
      <TabsList aria-label={props.label}>
        <For each={props.items}>
          {(item) => <TabsTab value={item.value}>{item.label}</TabsTab>}
        </For>
      </TabsList>
      <For each={props.items}>
        {(item) => <TabsPanel value={item.value}>{item.content}</TabsPanel>}
      </For>
    </BaseTabs>
  );
}

export type AccordionItemData = {
  value: string;
  title: JSX.Element;
  content: JSX.Element;
};

export type AccordionProps = {
  items: AccordionItemData[];
  /** Lets more than one item stay open. */
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export function Accordion(props: AccordionProps) {
  return (
    <BaseAccordion
      value={props.value}
      defaultValue={props.defaultValue}
      onValueChange={(value) => props.onValueChange?.(value)}
      multiple={props.multiple}
    >
      <For each={props.items}>
        {(item) => (
          <AccordionItem value={item.value}>
            <AccordionHeader>
              <AccordionTrigger>{item.title}</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>{item.content}</AccordionPanel>
          </AccordionItem>
        )}
      </For>
    </BaseAccordion>
  );
}

export type CollapsibleProps = {
  title: JSX.Element;
  children: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Collapsible(props: CollapsibleProps) {
  return (
    <BaseCollapsible
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={(open) => props.onOpenChange?.(open)}
    >
      <CollapsibleTrigger>{props.title}</CollapsibleTrigger>
      <CollapsiblePanel>{props.children}</CollapsiblePanel>
    </BaseCollapsible>
  );
}
