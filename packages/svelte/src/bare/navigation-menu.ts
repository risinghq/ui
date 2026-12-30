// Written by scripts/svelte-from-solid.ts from packages/solid/src/bare/navigation-menu.tsx. Change that file and run `bun run svelte`.
import * as base from "@ui-sdk/svelte/navigation-menu";

import { bare } from "./bare.ts";

export const NavigationMenuRoot = bare(base.NavigationMenu);
export const NavigationMenuList = bare(base.NavigationMenuList);
export const NavigationMenuItem = bare(base.NavigationMenuItem);
export const NavigationMenuTrigger = bare(base.NavigationMenuTrigger);
export const NavigationMenuContent = bare(base.NavigationMenuContent);
export const NavigationMenuLink = bare(base.NavigationMenuLink);
export const NavigationMenuViewport = bare(base.NavigationMenuViewport);
export const NavigationMenuIndicator = bare(base.NavigationMenuIndicator);
