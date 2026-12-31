// An avatar that falls back to the person's initials, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/avatar.css";
import { initials, tintOf } from "@risinghq/ui/avatar";
import { Show, createEffect, createSignal } from "solid-js";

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

export function Avatar(props: AvatarProps) {
  const [broken, setBroken] = createSignal<string>();
  const [image, setImage] = createSignal<HTMLImageElement>();
  const src = () => (props.src === broken() ? undefined : props.src);

  // An image in the server's HTML may have failed before this script ran.
  createEffect(image, (el) => {
    if (el?.complete && !el.naturalWidth) setBroken(props.src);
  });

  // The image lies over the initials, which show until it is drawn.
  return (
    <span
      data-slot="avatar"
      data-size={props.size}
      data-shape={props.shape}
      data-tint={tintOf(props.name)}
    >
      <span data-slot="avatar-fallback">
        <span aria-hidden="true">{initials(props.name)}</span>
        <Show when={!src()}>
          <span data-slot="visually-hidden">{props.name}</span>
        </Show>
      </span>
      <Show when={src()}>
        <img
          data-slot="avatar-image"
          src={src()}
          alt={props.name}
          onError={() => setBroken(props.src)}
          ref={setImage}
        />
      </Show>
    </span>
  );
}
