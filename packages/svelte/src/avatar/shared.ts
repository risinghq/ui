// Written by scripts/svelte-from-solid.ts from packages/solid/src/avatar.tsx. Change that file and run `bun run svelte`.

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
