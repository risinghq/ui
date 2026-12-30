import type { IconNode } from "@risinghq/ui/icon";
import type { SVGAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/icon.tsx. Change that file and run `bun run svelte`.
import type { Without } from "../content.ts";

export type IconProps = Without<SVGAttributes<SVGSVGElement>, "children"> & {
  icon: IconNode;
  /** Names the icon for assistive tech. Without it the icon is decorative. */
  label?: string;
};
