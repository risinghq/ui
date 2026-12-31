// An avatar that falls back to the person's initials, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/avatar.css";
import { initials, tintOf } from "@risinghq/ui/avatar";
import { useCallback, useReducer } from "react";

import { replace } from "./own.ts";

export type AvatarProps = {
  /** The person's name: the image's alt text and the source of the initials. */
  name: string;
  src?: string;
  /** sm fits a table row or a card, lg the head of a record; the default fits
   * a list. */
  size?: "sm" | "lg";
  /** A business or a product is a square; a person is round. */
  shape?: "square";
};

export type PersonProps = Pick<AvatarProps, "name" | "src" | "shape">;

/** A small avatar with the name beside it, for a cell or a line of text. */
export function Person(props: PersonProps) {
  return (
    <span data-slot="person">
      <span aria-hidden="true">
        <Avatar {...props} size="sm" />
      </span>
      <span data-slot="person-name">{props.name}</span>
    </span>
  );
}

export function Avatar({ name, src, size, shape }: AvatarProps) {
  const [broken, setBroken] = useReducer(
    replace<string | undefined>,
    undefined,
  );
  const hasImage = Boolean(src) && src !== broken;

  // An image in the server's HTML may have failed before this script ran.
  const check = useCallback(
    (el: HTMLImageElement | null) => {
      if (el?.complete && !el.naturalWidth) setBroken(src);
    },
    [src],
  );

  // The image lies over the initials, which show until it is drawn.
  return (
    <span
      data-slot="avatar"
      data-size={size}
      data-shape={shape}
      data-tint={tintOf(name)}
    >
      <span data-slot="avatar-fallback">
        <span aria-hidden="true">{initials(name)}</span>
        {hasImage ? null : <span data-slot="visually-hidden">{name}</span>}
      </span>
      {hasImage ? (
        <img
          data-slot="avatar-image"
          src={src}
          alt={name}
          onError={() => setBroken(src)}
          ref={check}
        />
      ) : null}
    </span>
  );
}
