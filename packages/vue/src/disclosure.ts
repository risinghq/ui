// Tabs, accordion and collapsible on @ui-sdk built from data, painted by the
// theme's components.css.

import "@risinghq/ui/theme/components.css";
import { cycleTabs } from "@risinghq/ui/tabs";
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

import { attacher } from "./attach.ts";
import { component, stateful, type Child } from "./component.ts";

/** "line" underlines the shown tab. "steps" is a column beside the panel,
 * where a line fills beside the shown step and the panels swap in a blur. */
export type TabsVariant = "line" | "steps";

export type TabItem = {
  value: string;
  label: Child;
  /** A sentence under the label. */
  description?: Child;
  content: Child;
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

export const Tabs = stateful<TabsProps>(
  "Tabs",
  (props) => {
    const cycle = attacher((el) => cycleTabs(el, { resume: props().resume }));

    return () => {
      const {
        items,
        label,
        variant,
        orientation,
        defaultValue,
        interval,
        resume: _resume,
        ...tabs
      } = props();
      const steps = variant === "steps";

      return h(
        BaseTabs,
        {
          ...tabs,
          orientation: steps ? "vertical" : orientation,
          "data-variant": steps ? "steps" : undefined,
          defaultValue: defaultValue ?? items[0]?.value,
          style: interval ? { "--tabs-interval": `${interval}ms` } : undefined,
          ref: interval ? (cycle as never) : undefined,
        },
        () => [
          h(TabsList, { "aria-label": label }, () =>
            items.map((item) =>
              h(TabsTab, { key: item.value, value: item.value }, () => [
                item.label,
                item.description
                  ? h("span", { "data-slot": "tabs-tab-description" }, [
                      item.description,
                    ])
                  : undefined,
              ]),
            ),
          ),
          ...items.map((item) =>
            h(TabsPanel, { key: item.value, value: item.value }, () => [
              item.content,
            ]),
          ),
        ],
      );
    };
  },
  ["resume"],
);

export {
  Accordion,
  type AccordionItemData,
  type AccordionProps,
  type AccordionVariant,
} from "./accordion.ts";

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
