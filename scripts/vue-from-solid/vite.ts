// Imports a Solid view as a Vue one: `view.tsx?vue`. The tests use it to hold
// each Vue part to the Solid part it copies, on the same view.

import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { transformWithOxc, type Plugin } from "vite";

import { translate } from "./translate.ts";

const PACKAGES = resolve(import.meta.dirname, "../../packages");
const SUFFIX = "?vue";

/** What a fixture calls to mount itself, which no part does. */
const RENDER = `import { render } from ${JSON.stringify(join(PACKAGES, "vue/tests/render.ts"))};\n`;

const moduleOf = (from: string) =>
  from
    .replace("@risinghq/ui/solid/", "@risinghq/ui/vue/")
    .replace("@ui-sdk/solid/", "@ui-sdk/vue/")
    .replace(/^(\..*)\/src\/([\w/-]+)\.tsx$/, join(PACKAGES, "vue/src/$2.ts"))
    .replace(/^(\..*\.tsx)$/, `$1${SUFFIX}`);

export const vueFromSolid = (): Plugin => ({
  name: "vue-from-solid",
  enforce: "pre",
  load(id) {
    if (!id.endsWith(`.tsx${SUFFIX}`)) return;

    const path = id.slice(0, -SUFFIX.length);
    const code = translate(readFileSync(path, "utf8"), path.slice(0, -4), {
      sourceOf: (name) =>
        readFileSync(join(PACKAGES, `solid/src/${name}.tsx`), "utf8"),
      moduleOf,
      helpers: join(PACKAGES, "vue/src"),
    });
    const mounts = /^render\(/m.test(code);
    return transformWithOxc(mounts ? RENDER + code : code, `${path}.ts`);
  },
});
