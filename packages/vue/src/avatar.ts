// An avatar on @ui-sdk that falls back to the person's initials, painted by
// the theme's components.css.

import "@risinghq/ui/theme/components.css";
import {
  Avatar as Base,
  AvatarFallback,
  AvatarImage,
} from "@ui-sdk/vue/avatar";
import { h } from "vue";

import { component } from "./component.ts";

export type AvatarProps = {
  /** The person's name: the image's alt text and the source of the initials. */
  name: string;
  src?: string;
  /** sm fits a table row or a card; the default fits a list or a header. */
  size?: "sm";
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

export const Avatar = component<AvatarProps>(({ name, src, size }) =>
  h(Base, { "data-size": size }, () => [
    src ? h(AvatarImage, { src, alt: name }) : null,
    h(AvatarFallback, () => [
      h("span", { "aria-hidden": "true" }, initials(name)),
      h("span", { "data-slot": "visually-hidden" }, name),
    ]),
  ]),
);
