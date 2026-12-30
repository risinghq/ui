// An avatar on @ui-sdk that falls back to the person's initials, painted by
// the theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/avatar.css";
import {
  Avatar as Base,
  AvatarFallback,
  AvatarImage,
} from "@ui-sdk/react/avatar";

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

export function Avatar({ name, src, size }: AvatarProps) {
  return (
    <Base data-size={size}>
      {src ? <AvatarImage src={src} alt={name} /> : null}
      <AvatarFallback>
        <span aria-hidden="true">{initials(name)}</span>
        <span data-slot="visually-hidden">{name}</span>
      </AvatarFallback>
    </Base>
  );
}
