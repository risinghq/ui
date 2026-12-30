// Accordion on @ui-sdk, painted by the theme's accordion.css: the parts, and
// Accordion, which builds them from data. ./bare/accordion has the same parts
// without the look.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/accordion.css";
import "@risinghq/ui/theme/accordion-cards.css";
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Accordion as BaseRoot,
  AccordionTrigger as BaseTrigger,
} from "@ui-sdk/react/accordion";
import type { ComponentProps, ReactNode } from "react";

export { AccordionHeader, AccordionItem, AccordionPanel };

/** "ruled" draws a line between items. "cards" joins them in one card, and an
 * open item splits off into its own. */
export type AccordionVariant = "ruled" | "cards";

export type AccordionRootProps = ComponentProps<typeof BaseRoot> & {
  /** "ruled" when absent. */
  variant?: AccordionVariant;
};

export function AccordionRoot({ variant, ...props }: AccordionRootProps) {
  return (
    <BaseRoot
      data-variant={variant === "cards" ? "cards" : undefined}
      {...props}
    />
  );
}

export type AccordionTriggerProps = Omit<
  ComponentProps<typeof BaseTrigger>,
  "children"
> & {
  children?: ReactNode;
  /** Drawn before the title, such as an icon. */
  leading?: ReactNode;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: ReactNode;
};

export function AccordionTrigger({
  leading,
  icon,
  children,
  ...props
}: AccordionTriggerProps) {
  return (
    <BaseTrigger data-icon={icon === false ? "none" : undefined} {...props}>
      {leading ? (
        <span data-slot="accordion-leading" aria-hidden="true">
          {leading}
        </span>
      ) : null}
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
  /** Drawn before the title, such as an icon. */
  leading?: ReactNode;
  content: ReactNode;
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
  icon?: ReactNode;
};

export function Accordion({
  items,
  variant,
  multiple,
  value,
  defaultValue,
  onValueChange,
  icon,
}: AccordionProps) {
  return (
    <AccordionRoot
      variant={variant}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v)}
      multiple={multiple}
    >
      {items.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionHeader>
            <AccordionTrigger leading={item.leading} icon={icon}>
              {item.title}
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>{item.content}</AccordionPanel>
        </AccordionItem>
      ))}
    </AccordionRoot>
  );
}
