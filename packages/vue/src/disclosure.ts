// Tabs and a collapsible built from data, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/collapsible.css";
import "@risinghq/ui/theme/tabs.css";
import "@risinghq/ui/theme/tabs-icons.css";
import "@risinghq/ui/theme/tabs-steps.css";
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
import { useSwap } from "./swap.ts";

/** "line" underlines the shown tab. "steps" is a column beside the panel,
 * where a line fills beside the shown step and the panels swap in a blur.
 * "icons" shows each tab's icon, and the name of the shown one. */
export type TabsVariant = "line" | "steps" | "icons";

export type TabItem = {
  value: string;
  label: Child;
  /** Draws an <svg> before the label. "icons" needs one on every tab. */
  icon?: () => Child;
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
  orientation?: "horizontal" | "vertical";
  /**
   * Milliseconds each tab shows before the next is selected. Rotation holds
   * while the pointer is on the panel and on keyboard focus, and stops once the
   * reader picks a tab.
   */
  interval?: number;
  /** Goes on rotating from the tab the reader picks. */
  resume?: boolean;
} & ValueProps<string>;

const orientationOf = ({ variant, orientation = "horizontal" }: TabsProps) =>
  variant === "steps" ? "vertical" : orientation;

export const Tabs = stateful<TabsProps>(
  "Tabs",
  (props) => {
    const base = useId();
    const cycle = attacher((el) =>
      cycleTabs(el, {
        get resume() {
          return props().resume;
        },
      }),
    );
    const { value: held, change } = useValue<string | undefined>(
      props as () => ValueProps<string | undefined>,
      undefined,
    );

    /** The held tab, or the first when none is held or it is gone. */
    const selected = () => {
      const { items } = props();
      return items.find(({ value }) => value === held.value) ?? items[0];
    };

    const swap = useSwap(() => selected()?.value);

    function select(item: TabItem) {
      if (item.value !== selected()?.value) change(item.value);
    }

    function onKeydown(event: KeyboardEvent) {
      const list = event.currentTarget as HTMLElement;
      const target = rovingTarget(
        event,
        list.querySelectorAll<HTMLElement>("[role=tab]"),
        orientationOf(props()),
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
        variant,
        orientation: _orientation,
        interval,
        resume: _resume,
        ...root
      } = rest;
      const orientation = orientationOf(rest);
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
          [
            item.icon
              ? [
                  h("span", { "data-slot": "tabs-tab-icon" }, [item.icon()]),
                  h("span", { "data-slot": "tabs-tab-label" }, [item.label]),
                ]
              : item.label,
            item.description
              ? h("span", { "data-slot": "tabs-tab-description" }, [
                  item.description,
                ])
              : undefined,
          ],
        );
      });

      const panels = items.map((item) => {
        const state = swap(item.value);
        return (
          state &&
          h(
            "div",
            {
              key: item.value,
              "data-slot": "tabs-panel",
              role: "tabpanel",
              id: `${tabId(item)}-panel`,
              "aria-labelledby": tabId(item),
              ...direction,
              ...state,
            },
            [item.content],
          )
        );
      });

      return h(
        "div",
        mergeProps(root as never, {
          "data-slot": "tabs",
          "data-variant": variant === "line" ? undefined : variant,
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
          panels,
        ],
      );
    };
  },
  ["resume"],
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
