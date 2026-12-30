// Tabs and a collapsible built from data, painted by the theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/collapsible.css";
import "@risinghq/ui/theme/tabs.css";
import "@risinghq/ui/theme/tabs-icons.css";
import "@risinghq/ui/theme/tabs-steps.css";
import { rovingTarget } from "@risinghq/ui/roving";
import { enter, whenStill } from "@risinghq/ui/swap";
import { cycleTabs } from "@risinghq/ui/tabs";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { ClosingPanel } from "./panel.tsx";

/** "line" underlines the shown tab. "steps" is a column beside the panel,
 * where a line fills beside the shown step and the panels swap in a blur.
 * "icons" shows each tab's icon, and the name of the shown one. */
export type TabsVariant = "line" | "steps" | "icons";

export type TabItem = {
  value: string;
  label: ReactNode;
  /** Draws an <svg> before the label. "icons" needs one on every tab. */
  icon?: () => ReactNode;
  /** A sentence under the label. */
  description?: ReactNode;
  content: ReactNode;
};

export type TabsProps = {
  items: TabItem[];
  /** "line" when absent. "steps" is always vertical. */
  variant?: TabsVariant;
  /** Names the tab list for assistive technology. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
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

type TabPanelProps = {
  isShown: boolean;
  tabId: string;
  orientation: "horizontal" | "vertical";
  children: ReactNode;
};

/** A panel that stays on the page until its motion out has ended. */
function TabPanel({ isShown, tabId, orientation, children }: TabPanelProps) {
  const root = useRef<HTMLDivElement>(null);
  const [lingers, setLingers] = useState(isShown);
  if (isShown && !lingers) setLingers(true);

  const wasShown = useRef(isShown);
  useLayoutEffect(() => {
    if (isShown === wasShown.current) return;
    wasShown.current = isShown;
    if (isShown) {
      enter(root.current!);
      return;
    }

    let isBack = false;
    void whenStill(root.current!).then(() => {
      if (!isBack) setLingers(false);
    });
    return () => {
      isBack = true;
    };
  }, [isShown]);

  if (!isShown && !lingers) return null;
  return (
    <div
      data-slot="tabs-panel"
      role="tabpanel"
      id={`${tabId}-panel`}
      aria-labelledby={tabId}
      data-orientation={orientation}
      data-selected={isShown ? "" : undefined}
      data-ending-style={isShown ? undefined : ""}
      inert={!isShown}
      ref={root}
    >
      {children}
    </div>
  );
}

export function Tabs({
  items,
  variant,
  label,
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  interval,
  resume,
}: TabsProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);

  const direction = variant === "steps" ? "vertical" : orientation;

  // The held tab, or the first when none is held or it is gone.
  const held = items.find((item) => item.value === (value ?? own));
  const shown = (held ?? items[0])?.value;

  function select(picked: string) {
    if (picked === shown) return;
    setOwn(picked);
    onValueChange?.(picked);
  }

  const latest = useRef((_index: number) => {});
  useEffect(() => {
    latest.current = (index) => select(items[index]!.value);
  });
  const rotates = Boolean(interval);
  useEffect(
    () =>
      rotates
        ? cycleTabs(root.current!, {
            resume,
            select: (index) => latest.current(index),
          })
        : undefined,
    [rotates, resume],
  );

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const tabs =
      event.currentTarget.querySelectorAll<HTMLElement>("[role=tab]");
    const target = rovingTarget(event.nativeEvent, tabs, direction);
    if (!target) return;
    event.preventDefault();
    target.focus();
    target.click();
  }

  return (
    <div
      data-slot="tabs"
      data-variant={variant === "line" ? undefined : variant}
      data-orientation={direction}
      style={
        interval
          ? ({ "--tabs-interval": `${interval}ms` } as CSSProperties)
          : undefined
      }
      ref={root}
    >
      <div
        data-slot="tabs-list"
        role="tablist"
        aria-label={label}
        aria-orientation={direction === "vertical" ? "vertical" : undefined}
        data-orientation={direction}
        onKeyDown={onKeyDown}
      >
        {items.map((item, index) => (
          <button
            key={item.value}
            data-slot="tabs-tab"
            role="tab"
            id={`${id}-tab-${index}`}
            type="button"
            tabIndex={item.value === shown ? 0 : -1}
            aria-selected={item.value === shown}
            data-selected={item.value === shown ? "" : undefined}
            data-orientation={direction}
            onClick={() => select(item.value)}
          >
            {item.icon ? (
              <>
                <span data-slot="tabs-tab-icon">{item.icon()}</span>
                <span data-slot="tabs-tab-label">{item.label}</span>
              </>
            ) : (
              item.label
            )}
            {item.description ? (
              <span data-slot="tabs-tab-description">{item.description}</span>
            ) : null}
          </button>
        ))}
      </div>
      {items.map((item, index) => (
        <TabPanel
          key={item.value}
          isShown={item.value === shown}
          tabId={`${id}-tab-${index}`}
          orientation={direction}
        >
          {item.content}
        </TabPanel>
      ))}
    </div>
  );
}

export {
  Accordion,
  type AccordionItemData,
  type AccordionProps,
  type AccordionVariant,
} from "./accordion.tsx";

export type CollapsibleProps = {
  title: ReactNode;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Collapsible({
  title,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
}: CollapsibleProps) {
  const id = useId();
  const [own, setOwn] = useState(defaultOpen);
  const isOpen = open ?? own;
  const state = {
    "data-open": isOpen ? "" : undefined,
    "data-closed": isOpen ? undefined : "",
  };

  function change(next: boolean) {
    if (next === isOpen) return;
    setOwn(next);
    onOpenChange?.(next);
  }

  return (
    <div data-slot="collapsible" {...state}>
      <button
        data-slot="collapsible-trigger"
        id={`${id}-trigger`}
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        {...state}
        onClick={() => change(!isOpen)}
      >
        {title}
      </button>
      <ClosingPanel
        data-slot="collapsible-panel"
        id={id}
        aria-labelledby={`${id}-trigger`}
        {...state}
        isOpen={isOpen}
        size="--collapsible-panel-height"
        onFind={() => change(true)}
      >
        {children}
      </ClosingPanel>
    </div>
  );
}
