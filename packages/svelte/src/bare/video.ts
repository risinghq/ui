// Written by scripts/svelte-from-solid.ts from packages/solid/src/bare/video.tsx. Change that file and run `bun run svelte`.
import * as base from "../video/parts.ts";
import { bare } from "./bare.ts";

export const VideoRoot = bare(base.VideoRoot);
export const VideoClip = bare(base.VideoClip);
export const VideoToggle = bare(base.VideoToggle);
