// Written by scripts/svelte-from-solid.ts from packages/solid/src/audio.tsx. Change that file and run `bun run svelte`.

export { default as Audio } from "./audio/Audio.svelte";
export { default as AudioJump } from "./audio/AudioJump.svelte";
export { default as AudioChapters } from "./audio/AudioChapters.svelte";
export { default as AudioTranscript } from "./audio/AudioTranscript.svelte";
export {
  type AudioProps,
  type AudioJumpProps,
  type Chapter,
  type Turn,
} from "./audio/shared.ts";
