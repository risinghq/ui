// Accordion on @ui-sdk, painted by the theme's accordion.css: the parts, and
// Accordion, which builds them from data. ./bare/accordion has the same parts
// without the look.

import "@risinghq/ui/theme/components.css";
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Accordion as AccordionRoot,
  AccordionTrigger as BaseTrigger,
} from "@ui-sdk/react/accordion";
import type { ComponentProps, ReactNode } from "react";

export { AccordionHeader, AccordionItem, AccordionPanel, AccordionRoot };

export type AccordionTriggerProps = Omit<
  ComponentProps<typeof BaseTrigger>,
  "children"
> & {
  children?: ReactNode;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: ReactNode;
};

export function AccordionTrigger({
  icon,
  children,
  ...props
}: AccordionTriggerProps) {
  return (
    <BaseTrigger data-icon={icon === false ? "none" : undefined} {...props}>
      {children}
      {icon ? (
        <span data-slot="accordion-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
    </BaseTrigger>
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
  /** Replaces the chevron of every item. `false` drops it. */
  icon?: ReactNode;
};

export function Accordion({
  items,
  multiple,
  value,
  defaultValue,
  onValueChange,
  icon,
}: AccordionProps) {
  return (
    <AccordionRoot
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v)}
      multiple={multiple}
    >
      {items.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionHeader>
            <AccordionTrigger icon={icon}>{item.title}</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>{item.content}</AccordionPanel>
        </AccordionItem>
      ))}
    </AccordionRoot>
  );
}
