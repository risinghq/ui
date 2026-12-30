// An accordion painted by the theme's accordion.css: the parts, and Accordion,
// which builds them from data.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/accordion.css";
import "@risinghq/ui/theme/accordion-cards.css";
import {
  computed,
  h,
  inject,
  mergeProps,
  provide,
  useId,
  type ButtonHTMLAttributes,
  type ComputedRef,
  type InjectionKey,
} from "vue";

import { component, stateful, type Attrs, type Child } from "./component.ts";
import { usePanel } from "./panel.ts";
import {
  openState,
  splitValue,
  useValue,
  VALUE_PROPS,
  type ValueProps,
} from "./state.ts";

/** "ruled" draws a line between items. "cards" joins them in one card, and an
 * open item splits off into its own. */
export type AccordionVariant = "ruled" | "cards";

type Root = {
  open: ComputedRef<string[]>;
  isDisabled: () => boolean;
  toggle: (item: string) => void;
};

type Item = {
  id: string;
  isOpen: ComputedRef<boolean>;
  isDisabled: () => boolean;
  toggle: () => void;
};

const ROOT: InjectionKey<Root> = Symbol("accordion");
const ITEM: InjectionKey<Item> = Symbol("accordion-item");

function useParent<T>(key: InjectionKey<T>, part: string, parent: string): T {
  const found = inject(key, undefined);
  if (!found) throw new Error(`${part} must be inside ${parent}`);
  return found;
}

const stateOf = (item: Item) => ({
  ...openState(item.isOpen.value),
  "data-disabled": item.isDisabled() ? "" : undefined,
});

type Part = Omit<Attrs, "class"> & { class?: unknown };

export type AccordionRootProps = Part & {
  /** "ruled" when absent. */
  variant?: AccordionVariant;
  /** Lets more than one item stay open. */
  multiple?: boolean;
  disabled?: boolean;
} & ValueProps<string[]>;

export const AccordionRoot = stateful<AccordionRootProps>(
  "AccordionRoot",
  (props, { slots }) => {
    const { value: open, change } = useValue(props, []);

    function toggle(item: string) {
      const others = open.value.filter((value) => value !== item);
      const isClosing = open.value.includes(item);
      if (isClosing) change(others);
      else change(props().multiple ? [...others, item] : [item]);
    }

    provide(ROOT, {
      open,
      isDisabled: () => Boolean(props().disabled),
      toggle,
    });

    return () => {
      const { rest } = splitValue<string[], AccordionRootProps>(props());
      const {
        variant,
        multiple: _multiple,
        disabled: _disabled,
        ...root
      } = rest;
      return h(
        "div",
        mergeProps(root as never, {
          "data-slot": "accordion",
          "data-variant": variant === "cards" ? "cards" : undefined,
        }),
        slots.default?.(),
      );
    };
  },
  ["multiple", "disabled"],
  VALUE_PROPS,
);

export type AccordionItemProps = Part & {
  /** What the root's `value` lists while the item is open. */
  value?: string;
  disabled?: boolean;
};

export const AccordionItem = stateful<AccordionItemProps>(
  "AccordionItem",
  (props, { slots }) => {
    const root = useParent(ROOT, "AccordionItem", "AccordionRoot");
    const id = useId();
    const value = () => props().value ?? id;

    const item: Item = {
      id,
      isOpen: computed(() => root.open.value.includes(value())),
      isDisabled: () => Boolean(props().disabled || root.isDisabled()),
      toggle: () => root.toggle(value()),
    };
    provide(ITEM, item);

    return () => {
      const { value: _value, disabled: _disabled, ...rest } = props();
      return h(
        "div",
        mergeProps(rest as never, {
          "data-slot": "accordion-item",
          ...stateOf(item),
        }),
        slots.default?.(),
      );
    };
  },
  ["disabled"],
  ["value"],
);

export type AccordionHeaderProps = Part;

export const AccordionHeader = component<AccordionHeaderProps>(
  (props, { slots }) => {
    const item = useParent(ITEM, "AccordionHeader", "AccordionItem");
    return h(
      "h3",
      mergeProps(props as never, {
        "data-slot": "accordion-header",
        ...stateOf(item),
      }),
      slots.default?.(),
    );
  },
);

export type AccordionTriggerProps = Omit<ButtonHTMLAttributes, "class"> & {
  /** Drawn before the title, such as an icon. */
  leading?: Child;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: Child;
  class?: unknown;
  [data: `data-${string}`]: unknown;
};

const decoration = (slot: string, content: Child) =>
  content
    ? h("span", { "data-slot": slot, "aria-hidden": "true" }, [content])
    : null;

export const AccordionTrigger = component<AccordionTriggerProps>(
  ({ leading, icon, ...rest }, { slots }) => {
    const item = useParent(ITEM, "AccordionTrigger", "AccordionItem");
    return h(
      "button",
      mergeProps(rest as never, {
        "data-slot": "accordion-trigger",
        "data-icon": icon === false ? "none" : undefined,
        id: `${item.id}-trigger`,
        type: "button",
        "aria-expanded": item.isOpen.value,
        "aria-controls": `${item.id}-panel`,
        disabled: item.isDisabled(),
        ...stateOf(item),
        onClick: item.toggle,
      }),
      [
        decoration("accordion-leading", leading),
        slots.default?.(),
        decoration("accordion-icon", icon),
      ],
    );
  },
);

export type AccordionPanelProps = Part;

export const AccordionPanel = stateful<AccordionPanelProps>(
  "AccordionPanel",
  (props, { slots }) => {
    const item = useParent(ITEM, "AccordionPanel", "AccordionItem");
    const panel = usePanel(
      () => item.isOpen.value,
      "--accordion-panel-height",
      () => {
        if (!item.isOpen.value) item.toggle();
      },
    );

    return () =>
      h(
        "div",
        mergeProps(props() as never, {
          "data-slot": "accordion-panel",
          role: "region",
          id: `${item.id}-panel`,
          "aria-labelledby": `${item.id}-trigger`,
          ...stateOf(item),
          ...panel,
        }),
        slots.default?.(),
      );
  },
);

export type AccordionItemData = {
  value: string;
  title: Child;
  /** Drawn before the title, such as an icon. */
  leading?: Child;
  content: Child;
};

export type AccordionProps = {
  items: AccordionItemData[];
  variant?: AccordionVariant;
  /** Lets more than one item stay open. */
  multiple?: boolean;
  /** Replaces the chevron of every item. `false` drops it. */
  icon?: Child;
} & ValueProps<string[]>;

export const Accordion = component<AccordionProps>(
  ({ items, icon, ...root }) =>
    h(AccordionRoot, root, () =>
      items.map((item) =>
        h(AccordionItem, { key: item.value, value: item.value }, () => [
          h(AccordionHeader, () => [
            h(AccordionTrigger, { leading: item.leading, icon }, () => [
              item.title,
            ]),
          ]),
          h(AccordionPanel, () => [item.content]),
        ]),
      ),
    ),
  ["multiple"],
);
