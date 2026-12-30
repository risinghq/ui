// Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`.

export { default as WordRotator } from "./motifs/WordRotator.svelte";
export { default as Polaroid } from "./motifs/Polaroid.svelte";
export { default as PolaroidStack } from "./motifs/PolaroidStack.svelte";
export { default as Marquee } from "./motifs/Marquee.svelte";
export { default as NumberTicker } from "./motifs/NumberTicker.svelte";
export { default as NumberRoll } from "./motifs/NumberRoll.svelte";
export { default as ScrambleText } from "./motifs/ScrambleText.svelte";
export { default as WordReveal } from "./motifs/WordReveal.svelte";
export {
  type WordRotatorProps,
  type PolaroidProps,
  type PolaroidPhoto,
  type PolaroidStackProps,
  type NumberTickerProps,
  type NumberRollProps,
  type ScrambleTextProps,
  type WordRevealProps,
} from "./motifs/shared.ts";
export type { MarqueeProps } from "./marquee/row.ts";
