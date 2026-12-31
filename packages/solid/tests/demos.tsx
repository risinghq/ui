// The site's demos, to draw on a server and to hydrate in a browser as
// `window.kit`.

import { renderToString, hydrate as start } from "@solidjs/web";
import type { Component } from "solid-js";

type Demo = { default?: Component };

const FOLDER = "../../../apps/site/src/solid/demos/";
const files = import.meta.glob<Demo>(
  "../../../apps/site/src/solid/demos/**/*.tsx",
  { eager: true },
);

/** Each demo by its path. A file without a default holds parts of the others. */
const demos: Record<string, Component> = Object.fromEntries(
  Object.entries(files).flatMap(([path, demo]) =>
    demo.default ? [[path.slice(FOLDER.length, -4), demo.default]] : [],
  ),
);

/** The markup of each demo by its name, as a server sends it. */
export const serve = (): [name: string, html: string][] =>
  Object.entries(demos).map(([name, Demo]) => [
    name,
    renderToString(() => <Demo />),
  ]);

let stop: (() => void) | undefined;

/** Puts what the server drew on the page and starts the demo on it. */
export function hydrate(name: string, html: string) {
  stop?.();
  document.body.innerHTML = '<div id="app"></div>';
  const target = document.querySelector("#app")!;
  target.innerHTML = html;

  // A page hydrates once, and draws from nothing after that. This one starts
  // over for each demo.
  Object.assign(Reflect.get(window, "_$HY") as object, {
    done: false,
    events: [],
    completed: new WeakSet(),
    r: {},
  });
  const Demo = demos[name]!;
  stop = start(() => <Demo />, target);
}
