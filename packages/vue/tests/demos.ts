// The site's Solid demos, translated to Vue, to hydrate in a browser as
// `window.kit`.

import { createSSRApp, type App, type Component } from "vue";

type Demo = { default?: Component };

const FOLDER = "../../../apps/site/src/solid/demos/";
const files = import.meta.glob<Demo>(
  "../../../apps/site/src/solid/demos/**/*.tsx",
  { query: "?vue", eager: true },
);

/** Each demo by its path. A file without a default holds parts of the others. */
export const demos: Record<string, Component> = Object.fromEntries(
  Object.entries(files).flatMap(([path, demo]) =>
    demo.default ? [[path.slice(FOLDER.length), demo.default]] : [],
  ),
);

let last: App | undefined;

/** Puts what the server drew on the page and starts the demo on it. */
export function hydrate(name: string, html: string) {
  last?.unmount();
  document.body.innerHTML = '<div id="app"></div>';
  document.querySelector("#app")!.innerHTML = html;
  last = createSSRApp(demos[name]!);
  last.mount("#app");
}
