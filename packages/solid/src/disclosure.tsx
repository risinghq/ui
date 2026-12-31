// Tabs and a collapsible built from data, painted by the theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/collapsible.css";
import "@risinghq/ui/theme/tabs.css";
import "@risinghq/ui/theme/tabs-icons.css";
import "@risinghq/ui/theme/tabs-steps.css";
import { rovingTarget } from "@risinghq/ui/roving";
import { enter, whenStill } from "@risinghq/ui/swap";
import { cycleTabs } from "@risinghq/ui/tabs";
import type { JSX } from "@solidjs/web";
import {
  For,
  Show,
  createEffect,
  createSignal,
  createUniqueId,
  untrack,
  createMemo,
} from "solid-js";

import { ClosingPanel } from "./panel.tsx";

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
  children: JSX.Element;
};

/** A panel that stays on the page until its motion out has ended. */
function TabPanel(props: TabPanelProps) {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [lingers, setLingers] = createSignal(untrack(() => props.isShown));
  let isFirst = untrack(() => props.isShown);

  async function leave(el: HTMLElement) {
    await whenStill(el);
    if (!props.isShown) setLingers(false);
  }

  createEffect(
    () => ({ el: root(), isShown: props.isShown }),
    ({ el, isShown }) => {
      if (!el) return;
      if (!isShown) {
        void leave(el);
        return;
      }
      setLingers(true);
      if (!isFirst) enter(el);
      isFirst = false;
    },
  );

  return (
    <Show when={props.isShown || lingers()}>
      <div
        data-slot="tabs-panel"
        role="tabpanel"
        id={`${props.tabId}-panel`}
        aria-labelledby={props.tabId}
        data-orientation={props.orientation}
        data-selected={props.isShown ? "" : undefined}
        data-ending-style={props.isShown ? undefined : ""}
        inert={!props.isShown}
        ref={setRoot}
      >
        {props.children}
      </div>
    </Show>
  );
}

export function Tabs(props: TabsProps) {
  const id = createUniqueId();
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue));

  const orientation = () =>
    props.variant === "steps"
      ? "vertical"
      : (props.orientation ?? "horizontal");

  const items = createMemo(() => props.items);
  /** The held tab, or the first when none is held or it is gone. */
  const shown = () => {
    const held = props.value ?? own();
    const item = items().find(({ value }) => value === held);
    return (item ?? items()[0])?.value;
  };

  function select(value: string) {
    if (value === shown()) return;
    setOwn(value);
    props.onValueChange?.(value);
  }

  createEffect(
    () => ({
      el: props.interval ? root() : undefined,
      resume: props.resume,
    }),
    ({ el, resume }) =>
      el
        ? cycleTabs(el, {
            resume,
            select: (index) => select(items()[index]!.value),
          })
        : undefined,
  );

  function onKeyDown(event: KeyboardEvent) {
    const list = event.currentTarget as HTMLElement;
    const tabs = list.querySelectorAll<HTMLElement>("[role=tab]");
    const target = rovingTarget(event, tabs, orientation());
    if (!target) return;
    event.preventDefault();
    target.focus();
    target.click();
  }

  return (
    <div
      data-slot="tabs"
      data-variant={props.variant === "line" ? undefined : props.variant}
      data-orientation={orientation()}
      style={
        props.interval
          ? { "--tabs-interval": `${props.interval}ms` }
          : undefined
      }
      ref={setRoot}
    >
      <div
        data-slot="tabs-list"
        role="tablist"
        aria-label={props.label}
        aria-orientation={orientation() === "vertical" ? "vertical" : undefined}
        data-orientation={orientation()}
        onKeyDown={onKeyDown}
      >
        <For each={items()}>
          {(item, index) => (
            <button
              data-slot="tabs-tab"
              role="tab"
              id={`${id}-tab-${index()}`}
              type="button"
              tabindex={item.value === shown() ? 0 : -1}
              aria-selected={item.value === shown() ? "true" : "false"}
              data-selected={item.value === shown() ? "" : undefined}
              data-orientation={orientation()}
              onClick={() => select(item.value)}
            >
              <Show when={item.icon} fallback={item.label}>
                <span data-slot="tabs-tab-icon">{item.icon!()}</span>
                <span data-slot="tabs-tab-label">{item.label}</span>
              </Show>
              <Show when={item.description}>
                <span data-slot="tabs-tab-description">{item.description}</span>
              </Show>
            </button>
          )}
        </For>
      </div>
      <For each={items()}>
        {(item, index) => (
          <TabPanel
            isShown={item.value === shown()}
            tabId={`${id}-tab-${index()}`}
            orientation={orientation()}
          >
            {item.content}
          </TabPanel>
        )}
      </For>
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
  title: JSX.Element;
  children: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Collapsible(props: CollapsibleProps) {
  const id = createUniqueId();
  const [own, setOwn] = createSignal(untrack(() => props.defaultOpen ?? false));
  const isOpen = () => props.open ?? own();
  const state = () => ({
    "data-open": isOpen() ? "" : undefined,
    "data-closed": isOpen() ? undefined : "",
  });

  function change(next: boolean) {
    if (next === isOpen()) return;
    setOwn(next);
    props.onOpenChange?.(next);
  }

  return (
    <div data-slot="collapsible" {...state()}>
      <button
        data-slot="collapsible-trigger"
        id={`${id}-trigger`}
        type="button"
        aria-expanded={isOpen() ? "true" : "false"}
        aria-controls={id}
        {...state()}
        onClick={() => change(!isOpen())}
      >
        {props.title}
      </button>
      <ClosingPanel
        data-slot="collapsible-panel"
        id={id}
        aria-labelledby={`${id}-trigger`}
        {...state()}
        isOpen={isOpen()}
        size="--collapsible-panel-height"
        onFind={() => change(true)}
      >
        {props.children}
      </ClosingPanel>
    </div>
  );
}
