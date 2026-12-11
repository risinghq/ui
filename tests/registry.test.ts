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

// The package an import or a dependency names, without its version or subpath:
// "@ui-sdk/core@0.1.0" and "@ui-sdk/core/layer.css" both give "@ui-sdk/core".
function packageName(spec: string): string {
  const parts = spec.split("/");
  const name = spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]!;
  return name.replace(/(?<=.)@.*$/, "");
}

const FRAMEWORK_IMPORTS =
  /^(react|react\/jsx-runtime|solid-js|@solidjs\/web|svelte|svelte\/elements|vue|tailwindcss)$/;

// An installed item must compile on its own: every relative import resolves to
// a file the item or its dependencies install, and every other import is the
// project's framework or a package an item in the set declares.
test.each([...all.keys()])("%s installs a closed set of files", (name) => {
  const set = [...closure(name)].map((n) => all.get(n)!);
  const files = set.flatMap((i) => i.files);
  const packages = new Set(set.flatMap((i) => i.dependencies).map(packageName));
  const targets = new Set(files.map((f) => f.target));
  const resolves = (from: string, spec: string) => {
    if (!spec.startsWith("."))
      return FRAMEWORK_IMPORTS.test(spec) || packages.has(packageName(spec));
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
