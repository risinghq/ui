// A dropdown menu on @ui-sdk built from data, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/menu.css";
import {
  Menu as Base,
  MenuContent,
  MenuItems,
  MenuTrigger,
  type MenuData,
} from "@ui-sdk/react/menu";
import type { ComponentProps, ReactNode } from "react";

import { Chevron } from "./icons.tsx";

export type { MenuData };

export type MenuProps = Omit<
  ComponentProps<typeof Base>,
  "children" | "items"
> & {
  /** The trigger button's label. */
  label: ReactNode;
  /**
   * Items, strings, separators, groups, checkbox items, radio groups and
   * submenus. `onAction` receives a chosen item's value.
   */
  items: MenuData;
  variant?: "primary" | "secondary" | "ghost";
};

export function Menu({ label, items, variant, ...options }: MenuProps) {
  return (
    <Base {...options}>
      <MenuTrigger data-variant={variant === "secondary" ? undefined : variant}>
        {label}
        <Chevron />
      </MenuTrigger>
      <MenuContent>
        <MenuItems items={items} />
      </MenuContent>
    </Base>
  );
}
