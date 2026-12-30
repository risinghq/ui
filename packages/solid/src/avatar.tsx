// An avatar on @ui-sdk that falls back to the person's initials, painted by
// the theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/avatar.css";
import {
  Avatar as Base,
  AvatarFallback,
  AvatarImage,
} from "@ui-sdk/solid/avatar";
import { Show } from "solid-js";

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

export function Avatar(props: AvatarProps) {
  return (
    <Base data-size={props.size}>
      <Show when={props.src}>
        {(src) => <AvatarImage src={src()} alt={props.name} />}
      </Show>
      <AvatarFallback>
        <span aria-hidden="true">{initials(props.name)}</span>
        <span data-slot="visually-hidden">{props.name}</span>
      </AvatarFallback>
    </Base>
  );
}
