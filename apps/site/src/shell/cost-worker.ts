// Builds one app from an entry module with Vite, Solid and the kit's plugin,
// and answers with the gzipped bytes of the CSS it emits. cost.ts runs one of
// these per core; Node runs this file from source.
import { parentPort, workerData } from "node:worker_threads";
import { gzipSync } from "node:zlib";

import solid from "@solidjs/vite-plugin";
import { build, type Plugin, type Rolldown } from "vite";

import { ui } from "../../../../packages/build/src/vite.ts";

const ENTRY = "\0cost-entry";
const DOCS = "\0cost-docs";

/** Serves the entry, and stubs the docs chrome so only the demo counts. */
function entry(code: string): Plugin {
  return {
    name: "cost-entry",
    enforce: "pre",
    resolveId: (id) =>
      id === ENTRY ? id : id === "@risinghq/ui/solid/docs" ? DOCS : null,
    load: (id) =>
      id === ENTRY
        ? code
        : id === DOCS
          ? "export const Demo = (props) => props.children; export const CopyButton = () => null;"
          : null,
  };
}

async function cssBytes(code: string): Promise<number> {
  const out = (await build({
    root: workerData.root,
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: "silent",
    plugins: [entry(code), solid(), ui()],
    build: { write: false, rolldownOptions: { input: { app: ENTRY } } },
  })) as Rolldown.RolldownOutput;
  let bytes = 0;
  for (const file of out.output) {
    if (file.type === "asset" && file.fileName.endsWith(".css"))
      bytes += gzipSync(file.source).length;
  }
  return bytes;
}

parentPort!.on("message", ({ id, code }: { id: number; code: string }) => {
  cssBytes(code).then(
    (bytes) => parentPort!.postMessage({ id, bytes }),
    (error: unknown) => parentPort!.postMessage({ id, error: String(error) }),
  );
});
