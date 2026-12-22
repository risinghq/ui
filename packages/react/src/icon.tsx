// A stroke icon from lucide's data, or any set with the same shape. The kit
// ships no icon data: import only the icons a page uses from `lucide`.

import { iconMarkup, type IconNode } from "@risinghq/ui/icon";
import type { ComponentProps } from "react";

export type { IconNode };

export type IconProps = Omit<ComponentProps<"svg">, "children"> & {
  icon: IconNode;
  /** Names the icon for assistive tech. Without it the icon is decorative. */
  label?: string;
};

/** Draws `icon` at 1em in the current text colour. */
export function Icon({ icon, label, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
      dangerouslySetInnerHTML={{ __html: iconMarkup(icon) }}
    />
  );
}
