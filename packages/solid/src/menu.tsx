// A button that opens a list of commands, on the browser's own popover.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/menu.css";
import "@risinghq/ui/theme/overlay.css";
import {
  pressMenu,
  toItem,
  type MenuEntry,
  type MenuGroup,
  type MenuItem,
} from "@risinghq/ui/menu";
import { isGroup, isSeparator } from "@risinghq/ui/options";
import type { PressPopup } from "@risinghq/ui/popup";
import type { JSX } from "@solidjs/web";
import {
  For,
  Show,
  createEffect,
  createSignal,
  createUniqueId,
  omit,
  untrack,
} from "solid-js";

import { Chevron } from "./icons.tsx";

type OwnProps = {
  /** The trigger button's label. An icon alone needs an `aria-label` too. */
  label: JSX.Element;
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  items: readonly MenuEntry[];
  /** Receives the value of the item picked. */
  onAction?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's look; `bare` leaves it to the page. */
  variant?: "primary" | "secondary" | "ghost" | "bare";
  style?: JSX.CSSProperties;
};

/** Other attributes go to the trigger button. */
export type MenuProps = OwnProps &
  Omit<
    JSX.ButtonHTMLAttributes<HTMLButtonElement>,
    keyof OwnProps | "id" | "ref" | "type" | "children"
  >;

function Item(props: { item: MenuItem | string }) {
  const item = () => toItem(props.item);
  return (
    <button
      type="button"
      role="menuitem"
      tabindex={-1}
      data-slot="menu-item"
      data-value={item().value}
      data-destructive={item().destructive ? "" : undefined}
      disabled={item().disabled}
    >
      {item().label}
      <Show when={item().shortcut}>
        <span data-slot="menu-shortcut">{item().shortcut}</span>
      </Show>
    </button>
  );
}

function Group(props: { group: MenuGroup }) {
  return (
    <div role="group" data-slot="menu-group" aria-label={props.group.label}>
      <div data-slot="menu-group-label" aria-hidden="true">
        {props.group.label}
      </div>
      <For each={props.group.items}>{(item) => <Item item={item} />}</For>
    </div>
  );
}

function Entry(props: { entry: MenuEntry }) {
  const entry = props.entry;
  if (isGroup(entry)) return <Group group={entry} />;
  if (isSeparator(entry)) return <hr data-slot="menu-separator" />;
  return <Item item={entry} />;
}

export function Menu(props: MenuProps) {
  const rest = omit(
    props,
    "label",
    "items",
    "onAction",
    "open",
    "defaultOpen",
    "onOpenChange",
    "variant",
    "style",
  );
  const id = createUniqueId();
  const [own, setOwn] = createSignal(untrack(() => props.defaultOpen ?? false));
  const isOpen = () => props.open ?? own();
  const [button, setButton] = createSignal<HTMLElement>();
  const [panel, setPanel] = createSignal<HTMLElement>();
  let popup: PressPopup | undefined;

  // The browser has opened or closed it already. Each report runs the sync
  // again, so an owner who refuses is followed.
  const [reports, setReports] = createSignal(0);
  function change(next: boolean) {
    if (next === isOpen()) return;
    setOwn(next);
    props.onOpenChange?.(next);
    setReports((count) => count + 1);
  }

  createEffect(
    () => ({ trigger: button(), popover: panel() }),
    ({ trigger, popover }) => {
      if (!trigger || !popover) return;
      popup = pressMenu(trigger, popover, {
        change,
        pick: (value) => props.onAction?.(value),
      });
      return popup.stop;
    },
  );
  createEffect(
    () => ({ el: panel(), open: isOpen(), reports: reports() }),
    ({ open }) => popup?.sync(open),
  );

  return (
    <>
      <button
        {...rest}
        id={`${id}-trigger`}
        type="button"
        popovertarget={id}
        style={{ ...props.style, "anchor-name": `--${id}` }}
        data-slot="menu-trigger"
        data-variant={
          props.variant === "primary" || props.variant === "ghost"
            ? props.variant
            : undefined
        }
        data-bare={props.variant === "bare" ? "" : undefined}
        aria-haspopup="menu"
        data-open={isOpen() ? "" : undefined}
        ref={setButton}
      >
        {props.label}
        <Show when={props.variant !== "bare"}>
          <Chevron />
        </Show>
      </button>
      <div
        id={id}
        style={{ "position-anchor": `--${id}` }}
        popover="auto"
        role="menu"
        tabindex={-1}
        data-slot="menu-content"
        data-anchored=""
        data-align="start"
        aria-labelledby={`${id}-trigger`}
        ref={setPanel}
      >
        <For each={props.items}>{(entry) => <Entry entry={entry} />}</For>
      </div>
    </>
  );
}
