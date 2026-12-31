// An avatar that falls back to the person's initials, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/avatar.css";
import { initials, tintOf } from "@risinghq/ui/avatar";
import { h, shallowRef } from "vue";

import { attacher } from "./attach.ts";
import { component, stateful } from "./component.ts";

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

export const Avatar = stateful<AvatarProps>("Avatar", (props) => {
  const broken = shallowRef<string>();
  const markBroken = () => {
    broken.value = props().src;
  };

  // An image in the server's HTML may have failed before this script ran.
  const attach = attacher((el) => {
    const image = el as HTMLImageElement;
    if (image.complete && !image.naturalWidth) markBroken();
    return undefined;
  });

  return () => {
    const { name, src, size, shape } = props();
    const image =
      src && src !== broken.value
        ? h("img", {
            key: src,
            "data-slot": "avatar-image",
            src,
            alt: name,
            onError: markBroken,
            ref: attach as never,
          })
        : null;

    // The image lies over the initials, which show until it is drawn.
    const attrs = {
      "data-slot": "avatar",
      "data-size": size,
      "data-shape": shape,
      "data-tint": tintOf(name),
    };

    return h("span", attrs, [
      h("span", { "data-slot": "avatar-fallback" }, [
        h("span", { "aria-hidden": "true" }, initials(name)),
        image ? null : h("span", { "data-slot": "visually-hidden" }, name),
      ]),
      image,
    ]);
  };
});

export type PersonProps = Pick<AvatarProps, "name" | "src" | "shape">;

/** A small avatar with the name beside it, for a cell or a line of text. */
export const Person = component<PersonProps>((props) =>
  h("span", { "data-slot": "person" }, [
    h("span", { "aria-hidden": "true" }, h(Avatar, { ...props, size: "sm" })),
    h("span", { "data-slot": "person-name" }, props.name),
  ]),
);
