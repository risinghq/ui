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

/** "line" underlines the shown tab. "steps" is a column beside the panel,
 * where a line fills beside the shown step and the panels swap in a blur.
 * "icons" shows each tab's icon, and the name of the shown one. */
export type TabsVariant = "line" | "steps" | "icons";

export type TabItem = {
  value: string;
  label: ReactNode;
  /** Draws an <svg> before the label. "icons" needs one on every tab. */
  icon?: () => ReactNode;
  /** A sentence under the label. */
  description?: ReactNode;
  content: ReactNode;
};

export type TabsProps = {
  items: TabItem[];
  /** "line" when absent. "steps" is always vertical. */
  variant?: TabsVariant;
  /** Names the tab list for assistive technology. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | null) => void;
  orientation?: "horizontal" | "vertical";
  /**
   * Milliseconds each tab shows before the next is selected. Rotation holds
   * on hover and keyboard focus and stops once the reader picks a tab.
   */
  interval?: number;
  /** Goes on rotating from the tab the reader picks, once the pointer leaves. */
  resume?: boolean;
};

// Two stable callbacks, since a new one restarts the rotation.
const attachCycle = (el: HTMLDivElement | null) =>
  el ? cycleTabs(el) : undefined;

const attachResuming = (el: HTMLDivElement | null) =>
  el ? cycleTabs(el, { resume: true }) : undefined;

export function Tabs({
  items,
  variant,
  label,
  value,
  defaultValue,
  onValueChange,
  orientation,
  interval,
  resume,
}: TabsProps) {
  const steps = variant === "steps";
  const attach = resume ? attachResuming : attachCycle;

  return (
    <BaseTabs
      value={value}
      defaultValue={defaultValue ?? items[0]?.value}
      onValueChange={(v) => onValueChange?.(v)}
      orientation={steps ? "vertical" : orientation}
      data-variant={variant === "line" ? undefined : variant}
      style={
        interval
          ? ({ "--tabs-interval": `${interval}ms` } as CSSProperties)
          : undefined
      }
      ref={interval ? attach : undefined}
    >
      <TabsList aria-label={label}>
        {items.map((item) => (
          <TabsTab key={item.value} value={item.value}>
            {item.icon ? (
              <>
                <span data-slot="tabs-tab-icon">{item.icon()}</span>
                <span data-slot="tabs-tab-label">{item.label}</span>
              </>
            ) : (
              item.label
            )}
            {item.description && (
              <span data-slot="tabs-tab-description">{item.description}</span>
            )}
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
