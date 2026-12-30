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
} from "@ui-sdk/vue/menu";
import { h } from "vue";

import { component, type Child, type PropsOf } from "./component.ts";
import { Chevron } from "./icons.ts";

export type { MenuData };

export type MenuProps = Omit<PropsOf<typeof Base>, "items"> & {
  /** The trigger button's label. */
  label: Child;
  /**
   * Items, strings, separators, groups, checkbox items, radio groups and
   * submenus. `onAction` receives a chosen item's value.
   */
  items: MenuData;
  variant?: "primary" | "secondary" | "ghost";
};

export const Menu = component<MenuProps>(
  ({ label, items, variant, ...options }) =>
    h(Base, options, () => [
      h(
        MenuTrigger,
        { "data-variant": variant === "secondary" ? undefined : variant },
        () => [label, h(Chevron)],
      ),
      h(MenuContent, () => [h(MenuItems, { items })]),
    ]),
);
