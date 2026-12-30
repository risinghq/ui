// A project's dev server prebundles the kit: Vite bundles each module it
// imports before the first page, with the Svelte plugin's own compiler.

import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import { optimizeDeps, resolveConfig } from "vite";
import { expect, test } from "vitest";

const SOURCE = fileURLToPath(new URL("../src", import.meta.url));
const PROJECT = fileURLToPath(new URL("../../../apps/site", import.meta.url));

const isModule = (file: string) =>
  file.endsWith(".ts") && !file.endsWith(".d.ts");

test("a dev server prebundles every module", async () => {
  const files = (await readdir(SOURCE)).filter(isModule);
  const modules = files.map(
    (file) => `@risinghq/ui/svelte/${file.slice(0, -".ts".length)}`,
  );
  const cacheDir = await mkdtemp(join(tmpdir(), "kit-prebundle-"));

  try {
    const config = await resolveConfig(
      {
        configFile: false,
        root: PROJECT,
        cacheDir,
        logLevel: "silent",
        plugins: [svelte({ configFile: false })],
        optimizeDeps: { include: modules, noDiscovery: true },
      },
      "serve",
    );
    const { optimized } = await optimizeDeps(config, true);
    expect(Object.keys(optimized)).toEqual(expect.arrayContaining(modules));
  } finally {
    await rm(cacheDir, { recursive: true, force: true });
  }
}, 60_000);
