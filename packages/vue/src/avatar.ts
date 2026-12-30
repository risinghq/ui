// An avatar that falls back to the person's initials, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/avatar.css";
import { h, shallowRef } from "vue";

import { attacher } from "./attach.ts";
import { stateful } from "./component.ts";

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
    const { name, src, size } = props();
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
    return h("span", { "data-slot": "avatar", "data-size": size }, [
      h("span", { "data-slot": "avatar-fallback" }, [
        h("span", { "aria-hidden": "true" }, initials(name)),
        image ? null : h("span", { "data-slot": "visually-hidden" }, name),
      ]),
      image,
    ]);
  };
});
