// Accordion on @ui-sdk, painted by the theme's accordion.css: the parts, and
// Accordion, which builds them from data. ./bare/accordion has the same parts
// without the look.

import "@risinghq/ui/theme/components.css";
import type { JSX } from "@solidjs/web";
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Accordion as AccordionRoot,
  AccordionTrigger as BaseTrigger,
} from "@ui-sdk/solid/accordion";
import { For, Show, children, omit, type ComponentProps } from "solid-js";

export { AccordionHeader, AccordionItem, AccordionPanel, AccordionRoot };

export type AccordionTriggerProps = Omit<
  ComponentProps<typeof BaseTrigger>,
  "children"
> & {
  children?: JSX.Element;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: JSX.Element;
};

export function AccordionTrigger(props: AccordionTriggerProps) {
  const rest = omit(props, "icon", "children");
  const icon = children(() => props.icon);
  return (
    <BaseTrigger data-icon={icon() === false ? "none" : undefined} {...rest}>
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
  content: JSX.Element;
};

export type AccordionProps = {
  items: AccordionItemData[];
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
      value={props.value}
      defaultValue={props.defaultValue}
      onValueChange={(value) => props.onValueChange?.(value)}
      multiple={props.multiple}
    >
      <For each={props.items}>
        {(item) => (
          <AccordionItem value={item.value}>
            <AccordionHeader>
              <AccordionTrigger icon={props.icon}>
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
