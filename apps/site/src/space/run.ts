import * as space from "@risinghq/ui/space";
import * as three from "three";
import { AnimationClip, Object3D } from "three";

const modules: Record<string, object> = {
  "@risinghq/ui/space": space,
  three,
};

const NAMED = /^import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["'];?/gm;
const DEFAULT = /^export\s+default\s+/m;
const MOTION = /^export\s+const\s+motion\s*=/m;

export type Built = { model: Object3D; motion?: AnimationClip };

function load(name: string) {
  const module = modules[name];
  if (!module)
    throw new Error(
      `Import from "@risinghq/ui/space" or "three", not "${name}"`,
    );
  return module;
}

/** Runs one example: plain JavaScript with a default export and an optional `motion`. */
export function run(source: string): Built {
  const body = source
    .replace(NAMED, (_, names: string, from: string) => {
      const bindings = names.replace(/\s+as\s+/g, ": ");
      return `const {${bindings}} = load(${JSON.stringify(from)});`;
    })
    .replace(DEFAULT, "exported.model = ")
    .replace(MOTION, "const motion = exported.motion =");

  const exported: { model?: unknown; motion?: unknown } = {};
  // Only the reader's own typing reaches this: no link or store fills the editor.
  // oxlint-disable-next-line no-new-func, typescript/no-implied-eval
  new Function("load", "exported", `"use strict";\n${body}`)(load, exported);

  const { model, motion } = exported;
  if (!(model instanceof Object3D))
    throw new Error("Export a model: export default part(...)");
  if (motion === undefined) return { model };
  if (!(motion instanceof AnimationClip))
    throw new Error("Export a clip: export const motion = clip(...)");
  return { model, motion };
}
