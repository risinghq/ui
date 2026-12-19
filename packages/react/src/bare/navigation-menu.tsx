// The navigation menu's parts with their behaviour and no look: this module
// loads no CSS, and no kit rule selects a part it renders.

import * as base from "@ui-sdk/react/navigation-menu";

import { bare } from "./bare.tsx";

export const NavigationMenuRoot = bare(base.NavigationMenu);
export const NavigationMenuList = bare(base.NavigationMenuList);
export const NavigationMenuItem = bare(base.NavigationMenuItem);
export const NavigationMenuTrigger = bare(base.NavigationMenuTrigger);
export const NavigationMenuContent = bare(base.NavigationMenuContent);
export const NavigationMenuLink = bare(base.NavigationMenuLink);
export const NavigationMenuViewport = bare(base.NavigationMenuViewport);
export const NavigationMenuIndicator = bare(base.NavigationMenuIndicator);
