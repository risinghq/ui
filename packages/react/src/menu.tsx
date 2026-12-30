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
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import { Chevron } from "./icons.tsx";
import { entryKeys } from "./list-keys.ts";

type OwnProps = {
  /** The trigger button's label. An icon alone needs an `aria-label` too. */
  label: ReactNode;
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  items: readonly MenuEntry[];
  /** Receives the value of the item picked. */
  onAction?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's look; `bare` leaves it to the page. */
  variant?: "primary" | "secondary" | "ghost" | "bare";
};

/** Other attributes go to the trigger button. */
export type MenuProps = OwnProps &
  Omit<
    ComponentProps<"button">,
    keyof OwnProps | "id" | "ref" | "type" | "children"
  >;

function Item({ item }: { item: MenuItem | string }) {
  const { value, label, disabled, destructive, shortcut } = toItem(item);
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      data-slot="menu-item"
      data-value={value}
      data-destructive={destructive ? "" : undefined}
      disabled={disabled}
    >
      {label}
      {shortcut ? <span data-slot="menu-shortcut">{shortcut}</span> : null}
    </button>
  );
}

function Group({ group }: { group: MenuGroup }) {
  return (
    <div role="group" data-slot="menu-group" aria-label={group.label}>
      <div data-slot="menu-group-label" aria-hidden="true">
        {group.label}
      </div>
      {group.items.map((item) => (
        <Item key={toItem(item).value} item={item} />
      ))}
    </div>
  );
}

function Entry({ entry }: { entry: MenuEntry }) {
  if (isGroup(entry)) return <Group group={entry} />;
  if (isSeparator(entry)) return <hr data-slot="menu-separator" />;
  return <Item item={entry} />;
}

export function Menu({
  label,
  items,
  onAction,
  open,
  defaultOpen = false,
  onOpenChange,
  variant,
  style,
  ...rest
}: MenuProps) {
  const id = useId();
  // The browser has opened or closed it already. Each report is a new object,
  // so the panel is matched again after an owner who refuses.
  const [reported, setReported] = useState({ open: defaultOpen });
  const isOpen = open ?? reported.open;
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const popup = useRef<PressPopup>(null);
  const keys = entryKeys(items);

  function change(next: boolean) {
    if (next === isOpen) return;
    setReported({ open: next });
    onOpenChange?.(next);
  }
  const latest = useRef({ change, onAction });

  useEffect(() => {
    latest.current = { change, onAction };
  });
  useEffect(() => {
    const running = pressMenu(button.current!, panel.current!, {
      change: (next) => latest.current.change(next),
      pick: (value) => latest.current.onAction?.(value),
    });
    popup.current = running;
    return running.stop;
  }, []);
  useEffect(() => popup.current!.sync(open ?? reported.open), [open, reported]);

  return (
    <>
      <button
        {...rest}
        id={`${id}-trigger`}
        type="button"
        popoverTarget={id}
        style={{ ...style, anchorName: `--${id}` } as CSSProperties}
        data-slot="menu-trigger"
        data-variant={
          variant === "primary" || variant === "ghost" ? variant : undefined
        }
        data-bare={variant === "bare" ? "" : undefined}
        aria-haspopup="menu"
        data-open={isOpen ? "" : undefined}
        ref={button}
      >
        {label}
        {variant === "bare" ? null : <Chevron />}
      </button>
      <div
        id={id}
        style={{ positionAnchor: `--${id}` } as CSSProperties}
        popover="auto"
        role="menu"
        tabIndex={-1}
        data-slot="menu-content"
        data-anchored=""
        data-align="start"
        aria-labelledby={`${id}-trigger`}
        ref={panel}
      >
        {items.map((entry, index) => (
          <Entry key={keys[index]} entry={entry} />
        ))}
      </div>
    </>
  );
}
