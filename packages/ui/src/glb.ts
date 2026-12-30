import type { AnimationClip, Object3D } from "three";

/** A binary glTF file of the model, for Blender, a game engine or model-viewer. */
export async function glb(root: Object3D, clips: AnimationClip[] = []) {
  const { GLTFExporter } =
    await import("three/addons/exporters/GLTFExporter.js");
  const file = await new GLTFExporter().parseAsync(root, {
    binary: true,
    animations: clips,
  });
  return file as ArrayBuffer;
}
