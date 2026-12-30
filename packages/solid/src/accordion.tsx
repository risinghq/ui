// Accordion on @ui-sdk, painted by the theme's accordion.css: the parts, and
// Accordion, which builds them from data. ./bare/accordion has the same parts
// without the look.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/accordion.css";
import "@risinghq/ui/theme/accordion-cards.css";
import type { JSX } from "@solidjs/web";
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Accordion as BaseRoot,
  AccordionTrigger as BaseTrigger,
} from "@ui-sdk/solid/accordion";
import { For, Show, children, omit, type ComponentProps } from "solid-js";

export { AccordionHeader, AccordionItem, AccordionPanel };

/** "ruled" draws a line between items. "cards" joins them in one card, and an
 * open item splits off into its own. */
export type AccordionVariant = "ruled" | "cards";

export type AccordionRootProps = ComponentProps<typeof BaseRoot> & {
  /** "ruled" when absent. */
  variant?: AccordionVariant;
};

export function AccordionRoot(props: AccordionRootProps) {
  return (
    <BaseRoot
      data-variant={props.variant === "cards" ? "cards" : undefined}
      {...omit(props, "variant")}
    />
  );
}

export type AccordionTriggerProps = Omit<
  ComponentProps<typeof BaseTrigger>,
  "children"
> & {
  children?: JSX.Element;
  /** Drawn before the title, such as an icon. */
  leading?: JSX.Element;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: JSX.Element;
};

export function AccordionTrigger(props: AccordionTriggerProps) {
  const rest = omit(props, "icon", "leading", "children");
  const icon = children(() => props.icon);
  const leading = children(() => props.leading);
  return (
    <BaseTrigger data-icon={icon() === false ? "none" : undefined} {...rest}>
      <Show when={leading()}>
        <span data-slot="accordion-leading" aria-hidden="true">
          {leading()}
        </span>
      </Show>
      {props.children}
      <Show when={icon()}>
        <span data-slot="accordion-icon" aria-hidden="true">
          {icon()}
        </span>
      </Show>
    </BaseTrigger>
  );
}

export type AccordionItemData = {
  value: string;
  title: JSX.Element;
  /** Drawn before the title, such as an icon. */
  leading?: JSX.Element;
  content: JSX.Element;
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
  icon?: JSX.Element;
};

export function Accordion(props: AccordionProps) {
  return (
    <AccordionRoot
      variant={props.variant}
      value={props.value}
      defaultValue={props.defaultValue}
      onValueChange={(value) => props.onValueChange?.(value)}
      multiple={props.multiple}
    >
      <For each={props.items}>
        {(item) => (
          <AccordionItem value={item.value}>
            <AccordionHeader>
              <AccordionTrigger leading={item.leading} icon={props.icon}>
                {item.title}
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>{item.content}</AccordionPanel>
          </AccordionItem>
        )}
      </For>
    </AccordionRoot>
  );
}
