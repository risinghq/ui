// A stroke icon from lucide's data, or any set with the same shape. The kit
// ships no icon data: import only the icons a page uses from `lucide`.

import { iconMarkup, type IconNode } from "@risinghq/ui/icon";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

export type { IconNode };

export type IconProps = Omit<
  JSX.SvgSVGAttributes<SVGSVGElement>,
  "children"
> & {
  icon: IconNode;
  /** Names the icon for assistive tech. Without it the icon is decorative. */
  label?: string;
};

/** Draws `icon` at 1em in the current text colour. */
export function Icon(props: IconProps) {
  // Astro passes every component a children prop, and a spread one would win
  // over innerHTML.
  const rest = omit(
    props as IconProps & { children?: never },
    "icon",
    "label",
    "children",
  );
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
      {...rest}
      innerHTML={iconMarkup(props.icon)}
    />
  );
}
