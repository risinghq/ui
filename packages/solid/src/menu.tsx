// A dropdown menu on @ui-sdk built from data, painted by the theme's
// components.css.

import "@risinghq/ui/theme/components.css";
import type { JSX } from "@solidjs/web";
import {
  Menu as Base,
  MenuContent,
  MenuItems,
  MenuTrigger,
  type MenuData,
} from "@ui-sdk/solid/menu";
import { omit, type ComponentProps } from "solid-js";

import { Chevron } from "./icons.tsx";

export type { MenuData };

export type MenuProps = Omit<
  ComponentProps<typeof Base>,
  "children" | "items"
> & {
  /** The trigger button's label. */
  label: JSX.Element;
  /**
   * Items, strings, separators, groups, checkbox items, radio groups and
   * submenus. `onAction` receives a chosen item's value.
   */
  items: MenuData;
  variant?: "primary" | "secondary" | "ghost";
};

export function Menu(props: MenuProps) {
  const options = omit(props, "label", "variant");
  return (
    <Base {...options}>
      <MenuTrigger
        data-variant={props.variant === "secondary" ? undefined : props.variant}
      >
        {props.label}
        <Chevron />
      </MenuTrigger>
      <MenuContent>
        <MenuItems items={props.items} />
      </MenuContent>
    </Base>
  );
}
