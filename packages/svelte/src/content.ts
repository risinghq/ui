import type { Snippet } from "svelte";

/** `Omit` that also drops an index signature, which would otherwise swallow
 * every named prop. @ui-sdk/svelte types its parts with one. */
export type Without<T, K extends PropertyKey> = {
  [P in keyof T as string extends P ? never : P extends K ? never : P]: T[P];
};

/** What a part draws where its props allow markup: text, or a snippet. */
export type Content = Snippet | string | number | boolean | null | undefined;
