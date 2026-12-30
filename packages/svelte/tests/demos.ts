// The site's demos, written in Svelte by `node scripts/svelte-from-solid.ts
// --demos`, to hydrate in a browser as `window.kit`.

import { hydrate as start, unmount, type Component } from "svelte";

type Demo = { default?: Component };

const FOLDER = "./demos/";
const files = import.meta.glob<Demo>(
  ["./demos/**/*.ts", "!./demos/**/shared.ts"],
  { eager: true },
);

/** Each demo by its path. A file without a default holds parts of the others. */
export const demos: Record<string, Component> = Object.fromEntries(
  Object.entries(files).flatMap(([path, demo]) =>
    demo.default ? [[path.slice(FOLDER.length, -3), demo.default]] : [],
  ),
);

let last: Record<string, unknown> | undefined;

/** Puts what the server drew on the page and starts the demo on it. */
export async function hydrate(name: string, html: string) {
  if (last) await unmount(last);
  document.body.innerHTML = '<div id="app"></div>';
  const target = document.querySelector("#app")!;
  target.innerHTML = html;
  last = start(demos[name]!, { target });
}
