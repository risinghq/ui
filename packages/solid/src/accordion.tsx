// An accordion painted by the theme's accordion.css: the parts, and Accordion,
// which builds them from data. ./bare/accordion has parts without the look.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/accordion.css";
import "@risinghq/ui/theme/accordion-cards.css";
import type { JSX } from "@solidjs/web";
import {
  For,
  Show,
  children,
  createContext,
  createSignal,
  createUniqueId,
  omit,
  untrack,
  useContext,
} from "solid-js";

import { ClosingPanel } from "./panel.tsx";

/** "ruled" draws a line between items. "cards" joins them in one card, and an
 * open item splits off into its own. */
export type AccordionVariant = "ruled" | "cards";

type Root = {
  isOpen: (item: string) => boolean;
  isDisabled: () => boolean;
  toggle: (item: string) => void;
};

type Item = {
  id: string;
  isOpen: () => boolean;
  isDisabled: () => boolean;
  toggle: () => void;
};

const RootContext = createContext<Root>();
const ItemContext = createContext<Item>();

const stateOf = (item: Item) => ({
  "data-open": item.isOpen() ? "" : undefined,
  "data-closed": item.isOpen() ? undefined : "",
  "data-disabled": item.isDisabled() ? "" : undefined,
});

type DivProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "ref">;

export type AccordionRootProps = DivProps & {
  /** "ruled" when absent. */
  variant?: AccordionVariant;
  /** Lets more than one item stay open. */
  multiple?: boolean;
  disabled?: boolean;
  /** The values of the open items. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export function AccordionRoot(props: AccordionRootProps) {
  const rest = omit(
    props,
    "variant",
    "multiple",
    "disabled",
    "value",
    "defaultValue",
    "onValueChange",
    "children",
  );
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue ?? []));
  const open = () => props.value ?? own();

  function toggle(item: string) {
    const others = open().filter((value) => value !== item);
    const opened = props.multiple ? [...others, item] : [item];
    const next = open().includes(item) ? others : opened;
    setOwn(next);
    props.onValueChange?.(next);
  }

  const root: Root = {
    isOpen: (item) => open().includes(item),
    isDisabled: () => Boolean(props.disabled),
    toggle,
  };
  return (
    <RootContext value={root}>
      <div
        {...rest}
        data-slot="accordion"
        data-variant={props.variant === "cards" ? "cards" : undefined}
      >
        {props.children}
      </div>
    </RootContext>
  );
}

export type AccordionItemProps = DivProps & {
  /** What the root's `value` lists while the item is open. */
  value?: string;
  disabled?: boolean;
};

export function AccordionItem(props: AccordionItemProps) {
  const rest = omit(props, "value", "disabled", "children");
  const root = useContext(RootContext);
  const id = createUniqueId();
  const value = () => props.value ?? id;

  const item: Item = {
    id,
    isOpen: () => root.isOpen(value()),
    isDisabled: () => Boolean(props.disabled) || root.isDisabled(),
    toggle: () => root.toggle(value()),
  };
  return (
    <ItemContext value={item}>
      <div {...rest} data-slot="accordion-item" {...stateOf(item)}>
        {props.children}
      </div>
    </ItemContext>
  );
}

export type AccordionHeaderProps = Omit<
  JSX.HTMLAttributes<HTMLHeadingElement>,
  "ref"
>;

export function AccordionHeader(props: AccordionHeaderProps) {
  const item = useContext(ItemContext);
  return <h3 {...props} data-slot="accordion-header" {...stateOf(item)} />;
}

export type AccordionTriggerProps = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "ref"
> & {
  /** Drawn before the title, such as an icon. */
  leading?: JSX.Element;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: JSX.Element;
};

export function AccordionTrigger(props: AccordionTriggerProps) {
  const rest = omit(props, "icon", "leading", "children");
  const item = useContext(ItemContext);
  const icon = children(() => props.icon);
  const leading = children(() => props.leading);
  return (
    <button
      data-icon={icon() === false ? "none" : undefined}
      {...rest}
      id={`${item.id}-trigger`}
      type="button"
      data-slot="accordion-trigger"
      aria-expanded={item.isOpen() ? "true" : "false"}
      aria-controls={`${item.id}-panel`}
      disabled={item.isDisabled()}
      {...stateOf(item)}
      onClick={() => item.toggle()}
    >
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
    </button>
  );
}

export type AccordionPanelProps = Omit<DivProps, "hidden">;

export function AccordionPanel(props: AccordionPanelProps) {
  const item = useContext(ItemContext);
  return (
    <ClosingPanel
      {...props}
      id={`${item.id}-panel`}
      role="region"
      data-slot="accordion-panel"
      aria-labelledby={`${item.id}-trigger`}
      {...stateOf(item)}
      isOpen={item.isOpen()}
      size="--accordion-panel-height"
      onFind={() => {
        if (!item.isOpen()) item.toggle();
      }}
    />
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
