// The looping video's parts with their behaviour and no look: this module loads
// no CSS, and no kit rule selects a part it renders.

import * as base from "../video/parts.tsx";
import { bare } from "./bare.tsx";

export const VideoRoot = bare(base.VideoRoot);
export const VideoClip = bare(base.VideoClip);
export const VideoToggle = bare(base.VideoToggle);
