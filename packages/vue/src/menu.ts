// Written by scripts/vue-from-solid.ts from packages/solid/src/menu.tsx.
// Change that file and run `bun run vue`.

// A button that opens a list of commands, on the browser's own popover.

import {
  pressMenu,
  toItem,
  type MenuEntry,
  type MenuGroup,
  type MenuItem,
} from "@risinghq/ui/menu";
import { isGroup, isSeparator } from "@risinghq/ui/options";
import type { PressPopup } from "@risinghq/ui/popup";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/menu.css";
import "@risinghq/ui/theme/overlay.css";
import { type ButtonHTMLAttributes, type CSSProperties, useId } from "vue";

import { component, type Child } from "./component.ts";
import { Chevron } from "./icons.ts";
import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "./part.ts";

type OwnProps = {
  /** The trigger button's label. An icon alone needs an `aria-label` too. */
  label: Child;
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  items: readonly MenuEntry[];
  /** Receives the value of the item picked. */
  onAction?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's look; `bare` leaves it to the page. */
  variant?: "primary" | "secondary" | "ghost" | "bare";
  style?: CSSProperties;
};

/** Other attributes go to the trigger button. */
export type MenuProps = OwnProps &
  Omit<
    ButtonHTMLAttributes,
    keyof OwnProps | "id" | "ref" | "type" | "children"
  >;

const Item = component<{ item: MenuItem | string }>((props) => {
  const item = () => toItem(props.item);
  return h(
    "button",
    {
      type: "button",
      role: "menuitem",
      tabindex: -1,
      "data-slot": "menu-item",
      "data-value": item().value,
      "data-destructive": item().destructive ? "" : undefined,
      disabled: item().disabled,
    },
    [
      item().label,
      item().shortcut
        ? h("span", { "data-slot": "menu-shortcut" }, [item().shortcut])
        : null,
    ],
  );
});

const Group = component<{ group: MenuGroup }>((props) => {
  return h(
    "div",
    {
      role: "group",
      "data-slot": "menu-group",
      "aria-label": props.group.label,
    },
    [
      h("div", { "data-slot": "menu-group-label", "aria-hidden": "true" }, [
        props.group.label,
      ]),
      props.group.items.map((item) => h(Item, { item })),
    ],
  );
});

const Entry = component<{ entry: MenuEntry }>((props) => {
  const entry = props.entry;
  if (isGroup(entry)) return h(Group, { group: entry });
  if (isSeparator(entry)) return h("hr", { "data-slot": "menu-separator" });
  return h(Item, { item: entry });
});

export const Menu = part<MenuProps>(
  "Menu",
  {
    props: ["label", "items", "onAction", "onOpenChange", "variant"],
    booleans: ["open", "defaultOpen"],
  },
  (props) => {
    const rest = () =>
      omit(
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
    const id = useId();
    const [own, setOwn] = createSignal((() => props.defaultOpen ?? false)());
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

    return () => [
      h(
        "button",
        {
          ...rest(),
          id: `${id}-trigger`,
          type: "button",
          popovertarget: id,
          style: { ...props.style, "anchor-name": `--${id}` },
          "data-slot": "menu-trigger",
          "data-variant":
            props.variant === "primary" || props.variant === "ghost"
              ? props.variant
              : undefined,
          "data-bare": props.variant === "bare" ? "" : undefined,
          "aria-haspopup": "menu",
          "data-open": isOpen() ? "" : undefined,
          ref: elementRef(setButton),
        },
        [props.label, props.variant !== "bare" ? h(Chevron) : null],
      ),
      h(
        "div",
        {
          id,
          style: { "position-anchor": `--${id}` },
          popover: "auto",
          role: "menu",
          tabindex: -1,
          "data-slot": "menu-content",
          "data-anchored": "",
          "data-align": "start",
          "aria-labelledby": `${id}-trigger`,
          ref: elementRef(setPanel),
        },
        [props.items.map((entry) => h(Entry, { entry }))],
      ),
    ];
  },
);
