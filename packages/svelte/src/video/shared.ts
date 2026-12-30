// Written by scripts/svelte-from-solid.ts from packages/solid/src/video.tsx. Change that file and run `bun run svelte`.

export type VideoProps = {
  src: string;
  /** The still shown before the clip loads and while it is held. */
  poster?: string;
  /** The toggle's name. Defaults to "Pause video". */
  label?: string;
  /** Renders the pause button. Defaults to true. */
  toggle?: boolean;
  class?: string;
  style?: string;
};

export type VideoEmbedProps = {
  /** The player's embed URL, such as https://www.youtube-nocookie.com/embed/ID. */
  src: string;
  /** Names the play button and the player frame. */
  title: string;
  poster: string;
  class?: string;
  style?: string;
};
