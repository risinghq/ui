// Written by scripts/svelte-from-solid.ts from packages/solid/src/video-player.tsx. Change that file and run `bun run svelte`.

export type VideoPlayerProps = {
  src: string;
  /** Names the video for the play button and the seek bar. */
  title: string;
  /** The length, shown until the file reports its own. */
  seconds: number;
  /** The still shown before the first play. */
  poster?: string;
  /** A WebVTT file of what is said. */
  captions?: string;
  /** Starts on its own. Set it only when the reader's click opened the player. */
  autoplay?: boolean;
  class?: string;
  style?: string;
};
