import { preset } from "../part.svelte.ts";

/** The part marked with data-bare, which keeps the kit's styles off it. */
export const bare = <Part>(part: Part): Part =>
  preset(part, { "data-bare": "" });
