// An accordion painted by the theme's accordion.css: the parts, and Accordion,
// which builds them from data. ./bare/accordion has parts without the look.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/accordion.css";
import "@risinghq/ui/theme/accordion-cards.css";
import {
  createContext,
  useContext,
  useId,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react";

import { useOwn } from "./own.ts";
import { ClosingPanel } from "./panel.tsx";

/** "ruled" draws a line between items. "cards" joins them in one card, and an
 * open item splits off into its own. */
export type AccordionVariant = "ruled" | "cards";

type Root = {
  open: string[];
  isDisabled: boolean;
  toggle: (item: string) => void;
};

type Item = {
  id: string;
  isOpen: boolean;
  isDisabled: boolean;
  toggle: () => void;
};

const RootContext = createContext<Root | null>(null);
const ItemContext = createContext<Item | null>(null);

function useItem(): Item {
  const item = useContext(ItemContext);
  if (!item) throw new Error("An accordion part needs an AccordionItem.");
  return item;
}

const stateOf = ({ isOpen, isDisabled }: Item) => ({
  "data-open": isOpen ? "" : undefined,
  "data-closed": isOpen ? undefined : "",
  "data-disabled": isDisabled ? "" : undefined,
});

type DivProps = Omit<ComponentProps<"div">, "ref">;

export type AccordionRootProps = Omit<DivProps, "defaultValue"> & {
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

export function AccordionRoot({
  variant,
  multiple,
  disabled = false,
  value,
  defaultValue,
  onValueChange,
  ...rest
}: AccordionRootProps) {
  const [open, , keep] = useOwn(value, defaultValue ?? []);

  const root = useMemo<Root>(() => {
    function toggle(item: string) {
      const others = open.filter((other) => other !== item);
      const opened = multiple ? [...others, item] : [item];
      const next = open.includes(item) ? others : opened;
      keep(next);
      onValueChange?.(next);
    }
    return { open, isDisabled: disabled, toggle };
  }, [open, disabled, multiple, onValueChange, keep]);

  return (
    <RootContext value={root}>
      <div
        {...rest}
        data-slot="accordion"
        data-variant={variant === "cards" ? "cards" : undefined}
      />
    </RootContext>
  );
}

export type AccordionItemProps = DivProps & {
  /** What the root's `value` lists while the item is open. */
  value?: string;
  disabled?: boolean;
};

export function AccordionItem({
  value,
  disabled = false,
  ...rest
}: AccordionItemProps) {
  const root = useContext(RootContext);
  if (!root) throw new Error("An AccordionItem needs an AccordionRoot.");
  const id = useId();
  const key = value ?? id;

  const isOpen = root.open.includes(key);
  const isDisabled = disabled || root.isDisabled;
  const { toggle } = root;
  const item = useMemo<Item>(
    () => ({ id, isOpen, isDisabled, toggle: () => toggle(key) }),
    [id, isOpen, isDisabled, toggle, key],
  );
  return (
    <ItemContext value={item}>
      <div {...rest} data-slot="accordion-item" {...stateOf(item)} />
    </ItemContext>
  );
}

export type AccordionHeaderProps = ComponentProps<"h3">;

export function AccordionHeader({ children, ...rest }: AccordionHeaderProps) {
  const item = useItem();
  return (
    <h3 {...rest} data-slot="accordion-header" {...stateOf(item)}>
      {children}
    </h3>
  );
}

export type AccordionTriggerProps = Omit<
  ComponentProps<"button">,
  "onClick"
> & {
  /** Drawn before the title, such as an icon. */
  leading?: ReactNode;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: ReactNode;
};

export function AccordionTrigger({
  leading,
  icon,
  children,
  ...rest
}: AccordionTriggerProps) {
  const item = useItem();
  return (
    <button
      data-icon={icon === false ? "none" : undefined}
      {...rest}
      id={`${item.id}-trigger`}
      type="button"
      data-slot="accordion-trigger"
      aria-expanded={item.isOpen}
      aria-controls={`${item.id}-panel`}
      disabled={item.isDisabled}
      {...stateOf(item)}
      onClick={item.toggle}
    >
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
    </button>
  );
}

export type AccordionPanelProps = Omit<DivProps, "hidden">;

export function AccordionPanel(props: AccordionPanelProps) {
  const item = useItem();
  return (
    <ClosingPanel
      {...props}
      id={`${item.id}-panel`}
      role="region"
      data-slot="accordion-panel"
      aria-labelledby={`${item.id}-trigger`}
      {...stateOf(item)}
      isOpen={item.isOpen}
      size="--accordion-panel-height"
      onFind={() => {
        if (!item.isOpen) item.toggle();
      }}
    />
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

export function Accordion({ items, icon, ...root }: AccordionProps) {
  return (
    <AccordionRoot {...root}>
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
