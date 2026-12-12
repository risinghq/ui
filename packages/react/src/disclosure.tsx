// Tabs, accordion and collapsible on @ui-sdk built from data, painted by the
// theme's components.css.

import "@risinghq/ui/theme/components.css";
import {
  Accordion as BaseAccordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion";
import {
  Collapsible as BaseCollapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible";
import {
  Tabs as BaseTabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/react/tabs";
import type { ReactNode } from "react";

export type TabItem = {
  value: string;
  label: ReactNode;
  content: ReactNode;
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

export function Tabs({
  items,
  label,
  value,
  defaultValue,
  onValueChange,
  orientation,
}: TabsProps) {
  return (
    <BaseTabs
      value={value}
      defaultValue={defaultValue ?? items[0]?.value}
      onValueChange={(v) => onValueChange?.(v)}
      orientation={orientation}
    >
      <TabsList aria-label={label}>
        {items.map((item) => (
          <TabsTab key={item.value} value={item.value}>
            {item.label}
          </TabsTab>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsPanel key={item.value} value={item.value}>
          {item.content}
        </TabsPanel>
      ))}
    </BaseTabs>
  );
}

export type AccordionItemData = {
  value: string;
  title: ReactNode;
  content: ReactNode;
};

export type AccordionProps = {
  items: AccordionItemData[];
  /** Lets more than one item stay open. */
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export function Accordion({
  items,
  multiple,
  value,
  defaultValue,
  onValueChange,
}: AccordionProps) {
  return (
    <BaseAccordion
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v)}
      multiple={multiple}
    >
      {items.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionHeader>
            <AccordionTrigger>{item.title}</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>{item.content}</AccordionPanel>
        </AccordionItem>
      ))}
    </BaseAccordion>
  );
}

export type CollapsibleProps = {
  title: ReactNode;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Collapsible({
  title,
  children,
  open,
  defaultOpen,
  onOpenChange,
}: CollapsibleProps) {
  return (
    <BaseCollapsible
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(o) => onOpenChange?.(o)}
    >
      <CollapsibleTrigger>{title}</CollapsibleTrigger>
      <CollapsiblePanel>{children}</CollapsiblePanel>
    </BaseCollapsible>
  );
}
