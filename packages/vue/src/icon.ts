// A stroke icon from lucide's data, or any set with the same shape. The kit
// ships no icon data: import only the icons a page uses from `lucide`.

import { iconMarkup, type IconNode } from "@risinghq/ui/icon";
import { h, type SVGAttributes } from "vue";

import { component } from "./component.ts";

export type { IconNode };

export type IconProps = SVGAttributes & {
  icon: IconNode;
  /** Names the icon for assistive tech. Without it the icon is decorative. */
  label?: string;
  /** In a template, `stroke-width`. 2 by default. */
  strokeWidth?: number | string;
};

/** Draws `icon` at 1em in the current text colour. */
export const Icon = component<IconProps>(
  ({ icon, label, strokeWidth = "2", ...rest }) =>
    h("svg", {
      viewBox: "0 0 24 24",
      width: "1em",
      height: "1em",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": strokeWidth,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      role: label ? "img" : undefined,
      "aria-label": label,
      "aria-hidden": label ? undefined : "true",
      ...rest,
      innerHTML: iconMarkup(icon),
    }),
);
