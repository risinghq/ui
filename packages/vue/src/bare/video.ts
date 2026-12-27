// Written by scripts/vue-from-solid.ts from packages/solid/src/bare/video.tsx.
// Change that file and run `bun run vue`.

// The looping video's parts with their behaviour and no look: this module loads
// no CSS, and no kit rule selects a part it renders.

import * as base from "../video/parts.ts";
import { bare } from "./bare.ts";

export const VideoRoot = bare(base.VideoRoot);
export const VideoClip = bare(base.VideoClip);
export const VideoToggle = bare(base.VideoToggle);
