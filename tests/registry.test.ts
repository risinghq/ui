import { posix } from "node:path";

import { expect, test } from "vitest";

import { itemJson, items, SITE } from "../scripts/registry.ts";

const all = new Map(items().map((i) => [i.name, itemJson(i)]));

function closure(name: string, seen = new Set<string>()): Set<string> {
  if (seen.has(name)) return seen;
  seen.add(name);
  for (const url of all.get(name)!.registryDependencies) {
    closure(url.slice(`${SITE}/r/`.length, -".json".length), seen);
  }
  return seen;
}

const FRAMEWORK_IMPORTS =
  /^(react|react\/jsx-runtime|solid-js|@solidjs\/web|svelte|svelte\/elements|vue)$/;

// An installed item must compile on its own: every relative import resolves to
// a file the item or its dependencies install, and every other import is the
// project's framework.
test.each([...all.keys()])("%s installs a closed set of files", (name) => {
  const files = [...closure(name)].flatMap((n) => all.get(n)!.files);
  const targets = new Set(files.map((f) => f.target));
  const resolves = (from: string, spec: string) => {
    if (!spec.startsWith(".")) return FRAMEWORK_IMPORTS.test(spec);
    const base = posix.join(posix.dirname(from), spec);
    return ["", ".ts", ".tsx"].some((e) => targets.has(base + e));
  };
  const broken = files.flatMap((file) =>
    [...file.content.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)]
      .map((m) => m[1])
      .filter((spec) => !resolves(file.target, spec))
      .map((spec) => `${file.target} imports ${spec}`),
  );
  expect(broken).toEqual([]);
});
