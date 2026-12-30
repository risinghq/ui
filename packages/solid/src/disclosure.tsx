// Tabs, accordion and collapsible on @ui-sdk built from data, painted by the
// theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/collapsible.css";
import "@risinghq/ui/theme/tabs.css";
import "@risinghq/ui/theme/tabs-icons.css";
import "@risinghq/ui/theme/tabs-steps.css";
import { cycleTabs } from "@risinghq/ui/tabs";
import type { JSX } from "@solidjs/web";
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
import { For, Show, createEffect, createSignal, untrack } from "solid-js";

/** "line" underlines the shown tab. "steps" is a column beside the panel,
 * where a line fills beside the shown step and the panels swap in a blur.
 * "icons" shows each tab's icon, and the name of the shown one. */
export type TabsVariant = "line" | "steps" | "icons";

export type TabItem = {
  value: string;
  label: JSX.Element;
  /** Draws an <svg> before the label. "icons" needs one on every tab. */
  icon?: () => JSX.Element;
  /** A sentence under the label. */
  description?: JSX.Element;
  content: JSX.Element;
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
   * while the pointer is on the panel and on keyboard focus, and stops once the
   * reader picks a tab.
   */
  interval?: number;
  /** Goes on rotating from the tab the reader picks. */
  resume?: boolean;
};

export function Tabs(props: TabsProps) {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue));
  /** The tab the reader or the rotation chose, or the first when it is gone. */
  const shown = () => {
    const { items } = props;
    const held = items.find(({ value }) => value === own()) ?? items[0];
    return props.value ?? held?.value;
  };
  const change = (value: string | null) => {
    if (value !== null) setOwn(value);
    props.onValueChange?.(value);
  };
  const select = (index: number) => change(props.items[index]!.value);

  createEffect(
    () => ({
      el: props.interval ? root() : undefined,
      resume: props.resume,
    }),
    ({ el, resume }) => (el ? cycleTabs(el, { resume, select }) : undefined),
  );

  return (
    <BaseTabs
      value={shown()}
      onValueChange={change}
      orientation={props.variant === "steps" ? "vertical" : props.orientation}
      data-variant={props.variant === "line" ? undefined : props.variant}
      style={
        props.interval
          ? { "--tabs-interval": `${props.interval}ms` }
          : undefined
      }
      ref={setRoot}
    >
      <TabsList aria-label={props.label}>
        <For each={props.items}>
          {(item) => (
            <TabsTab value={item.value}>
              <Show when={item.icon} fallback={item.label}>
                <span data-slot="tabs-tab-icon">{item.icon!()}</span>
                <span data-slot="tabs-tab-label">{item.label}</span>
              </Show>
              <Show when={item.description}>
                <span data-slot="tabs-tab-description">{item.description}</span>
              </Show>
            </TabsTab>
          )}
        </For>
      </TabsList>
      <For each={props.items}>
        {(item) => <TabsPanel value={item.value}>{item.content}</TabsPanel>}
      </For>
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
