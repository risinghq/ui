// Written by scripts/svelte-from-solid.ts from packages/solid/src/layout.tsx. Change that file and run `bun run svelte`.
import type { HTMLAttributes, HTMLFormAttributes } from "svelte/elements";

import type { Without, Content } from "../content.ts";

export type Attrs<E> = HTMLAttributes<E & EventTarget>;

export type HeaderProps = Without<Attrs<HTMLElement>, "title"> & {
  title: Content;
  description?: Content;
  /** Buttons or links; they wrap under the title when the row is short. */
  actions?: Content;
};

export type ToolbarProps = Attrs<HTMLDivElement> & {
  /** Controls pushed to the far end of the row. */
  end?: Content;
};

export type FormProps = HTMLFormAttributes & {
  /** The buttons that end the form, the primary one last. */
  actions?: Content;
};

export type ColumnsProps = Attrs<HTMLDivElement> & {
  /** The most columns the row holds; a column drops once each would fall
   * under the --column-min token. */
  count?: 2 | 3 | 4;
};

export type BentoTileProps = Attrs<HTMLDivElement> & {
  span?: 2 | 3 | 4 | 6;
  rows?: 1 | 2;
};
