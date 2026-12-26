// Tabs, accordion and collapsible on @ui-sdk built from data, painted by the
// theme's components.css.

import "@risinghq/ui/theme/components.css";
import { cycleTabs } from "@risinghq/ui/tabs";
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
import type { CSSProperties, ReactNode } from "react";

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
  /**
   * Milliseconds each tab shows before the next is selected. Rotation holds
   * on hover and focus and stops once the reader picks a tab.
   */
  interval?: number;
};

function attachCycle(el: HTMLDivElement | null) {
  return el ? cycleTabs(el) : undefined;
}

export function Tabs({
  items,
  label,
  value,
  defaultValue,
  onValueChange,
  orientation,
  interval,
}: TabsProps) {
  return (
    <BaseTabs
      value={value}
      defaultValue={defaultValue ?? items[0]?.value}
      onValueChange={(v) => onValueChange?.(v)}
      orientation={orientation}
      style={
        interval
          ? ({ "--tabs-interval": `${interval}ms` } as CSSProperties)
          : undefined
      }
      ref={interval ? attachCycle : undefined}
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

export {
  Accordion,
  type AccordionItemData,
  type AccordionProps,
  type AccordionVariant,
} from "./accordion.tsx";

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
