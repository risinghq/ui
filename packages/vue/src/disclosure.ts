// Tabs and a collapsible built from data, painted by the theme's
// components.css.

import "@risinghq/ui/theme/components.css";
import { rovingTarget } from "@risinghq/ui/roving";
import { cycleTabs } from "@risinghq/ui/tabs";
import { h, mergeProps, useId } from "vue";

import { attacher } from "./attach.ts";
import { stateful, type Child } from "./component.ts";
import { usePanel } from "./panel.ts";
import {
  OPEN_BOOLEANS,
  openState,
  splitValue,
  useOpen,
  useValue,
  VALUE_PROPS,
  withoutOpen,
  type OpenProps,
  type ValueProps,
} from "./state.ts";

export type TabItem = {
  value: string;
  label: Child;
  content: Child;
};

export type TabsProps = {
  items: TabItem[];
  /** Names the tab list for assistive technology. */
  label: string;
  orientation?: "horizontal" | "vertical";
  /**
   * Milliseconds each tab shows before the next is selected. Rotation holds
   * on hover and focus and stops once the reader picks a tab.
   */
  interval?: number;
} & ValueProps<string>;

export const Tabs = stateful<TabsProps>(
  "Tabs",
  (props) => {
    const base = useId();
    const cycle = attacher(cycleTabs);
    const { value: held, change } = useValue<string | undefined>(
      props as () => ValueProps<string | undefined>,
      undefined,
    );

    /** The held tab, or the first when none is held or it is gone. */
    const selected = () => {
      const { items } = props();
      return items.find(({ value }) => value === held.value) ?? items[0];
    };

    function select(item: TabItem) {
      if (item.value !== selected()?.value) change(item.value);
    }

    function onKeydown(event: KeyboardEvent) {
      const list = event.currentTarget as HTMLElement;
      const target = rovingTarget(
        event,
        list.querySelectorAll<HTMLElement>("[role=tab]"),
        props().orientation,
      );
      if (!target) return;
      event.preventDefault();
      target.focus();
      target.click();
    }

    return () => {
      const { rest } = splitValue<string, TabsProps>(props());
      const {
        items,
        label,
        orientation = "horizontal",
        interval,
        ...root
      } = rest;
      const shown = selected();
      const tabId = (item: TabItem) => `${base}-tab-${items.indexOf(item)}`;
      const direction = { "data-orientation": orientation };

      const tabs = items.map((item) => {
        const isSelected = item === shown;
        return h(
          "button",
          {
            key: item.value,
            "data-slot": "tabs-tab",
            role: "tab",
            id: tabId(item),
            type: "button",
            tabindex: isSelected ? 0 : -1,
            "aria-selected": isSelected,
            "data-selected": isSelected ? "" : undefined,
            ...direction,
            onClick: () => select(item),
          },
          [item.label],
        );
      });

      return h(
        "div",
        mergeProps(root as never, {
          "data-slot": "tabs",
          ...direction,
          style: interval ? { "--tabs-interval": `${interval}ms` } : undefined,
          ref: interval ? (cycle as never) : undefined,
        }),
        [
          h(
            "div",
            {
              "data-slot": "tabs-list",
              role: "tablist",
              "aria-label": label,
              "aria-orientation":
                orientation === "vertical" ? orientation : undefined,
              ...direction,
              onKeydown,
            },
            tabs,
          ),
          shown
            ? h(
                "div",
                {
                  key: shown.value,
                  "data-slot": "tabs-panel",
                  role: "tabpanel",
                  id: `${tabId(shown)}-panel`,
                  "aria-labelledby": tabId(shown),
                  "data-selected": "",
                  ...direction,
                },
                [shown.content],
              )
            : null,
        ],
      );
    };
  },
  [],
  [...VALUE_PROPS, "items", "orientation"],
);

export {
  Accordion,
  type AccordionItemData,
  type AccordionProps,
  type AccordionVariant,
} from "./accordion.ts";

export type CollapsibleProps = { title: Child } & OpenProps;

export const Collapsible = stateful<CollapsibleProps>(
  "Collapsible",
  (props, { slots }) => {
    const id = useId();
    const { value: isOpen, change } = useOpen(props);
    const panel = usePanel(
      () => isOpen.value,
      "--collapsible-panel-height",
      () => change(true),
    );

    return () => {
      const { title, ...rest } = withoutOpen(props());
      const state = openState(isOpen.value);
      return h(
        "div",
        mergeProps(rest as never, { "data-slot": "collapsible", ...state }),
        [
          h(
            "button",
            {
              "data-slot": "collapsible-trigger",
              id: `${id}-trigger`,
              type: "button",
              "aria-expanded": isOpen.value,
              "aria-controls": id,
              ...state,
              onClick: () => change(!isOpen.value),
            },
            [title],
          ),
          h(
            "div",
            {
              "data-slot": "collapsible-panel",
              id,
              "aria-labelledby": `${id}-trigger`,
              ...state,
              ...panel,
            },
            slots.default?.(),
          ),
        ],
      );
    };
  },
  OPEN_BOOLEANS,
);
