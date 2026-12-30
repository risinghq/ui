import type { Scene } from "@risinghq/ui";
import type { Component } from "svelte";
import type { HTMLCanvasAttributes } from "svelte/elements";

import { preset } from "./part.svelte.ts";
import SceneCanvas from "./scene/SceneCanvas.svelte";

export { fill } from "./fill.ts";
export { createScene } from "./scene.ts";

export type SceneProps<O extends object> = Partial<O> &
  Omit<HTMLCanvasAttributes, keyof O | "ref"> & {
    maxWidth?: number;
    ref?: (el: HTMLCanvasElement) => void;
  };

/** A component for `scene`: it takes the scene's options as props. */
export const sceneComponent = <O extends object>(scene: Scene<O>) =>
  preset(SceneCanvas, { scene }) as unknown as Component<SceneProps<O>>;
