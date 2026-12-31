// The reader's look: the named theme, the colour scheme, the size context and
// whether motion is paused. Each is an attribute on <html> and a localStorage
// entry, so it persists across pages. The default theme, "rising", sets no
// attribute, and a scheme left unset follows the device.

export const THEMES = [
  "rising",
  "console",
  "ledger",
  "stage",
  "arcade",
] as const;

export const CONTEXTS = ["app", "site"] as const;

export type Theme = (typeof THEMES)[number];
export type Context = (typeof CONTEXTS)[number];
export type Scheme = "light" | "dark";

const root = () => document.documentElement;

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

function forget(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {}
}

export function getTheme(): Theme {
  const set = root().dataset.theme;
  return THEMES.find((t) => t === set) ?? "rising";
}

export function setTheme(theme: Theme) {
  if (theme === "rising") delete root().dataset.theme;
  else root().dataset.theme = theme;
  save("theme", theme);
}

export function getScheme(): Scheme {
  const set = root().dataset.scheme;
  return set === "light" || set === "dark" ? set : deviceScheme();
}

type Point = { x: number; y: number };

const deviceScheme = (): Scheme =>
  matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

/** Sets the scheme. Given the point the reader clicked, the new scheme
 * spreads from it in a view transition; motion.css draws the circle. */
export function setScheme(scheme: Scheme, from?: Point) {
  spread(() => {
    root().dataset.scheme = scheme;
    save("scheme", scheme);
  }, from);
}

/** Switches to the other scheme. When that is the device's own, the saved
 * choice goes, so the page follows the device again. */
export function toggleScheme(from?: Point) {
  const next = getScheme() === "dark" ? "light" : "dark";
  if (next !== deviceScheme()) return setScheme(next, from);
  spread(() => {
    delete root().dataset.scheme;
    forget("scheme");
  }, from);
}

function spread(apply: () => void, from?: Point) {
  const still =
    root().dataset.motion === "off" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!from || still || !document.startViewTransition) return apply();
  const r = root();
  const radius = Math.hypot(
    Math.max(from.x, innerWidth - from.x),
    Math.max(from.y, innerHeight - from.y),
  );
  r.style.setProperty("--scheme-x", `${from.x}px`);
  r.style.setProperty("--scheme-y", `${from.y}px`);
  r.style.setProperty("--scheme-r", `${radius}px`);
  r.dataset.schemeSwitch = "";
  void document.startViewTransition(apply).finished.finally(() => {
    delete r.dataset.schemeSwitch;
  });
}

/** The centre of an element, for setScheme's origin. */
export function centreOf(el: Element) {
  const box = el.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

export function getContext(): Context {
  return root().dataset.context === "site" ? "site" : "app";
}

export function setContext(context: Context) {
  root().dataset.context = context;
  save("context", context);
}

/** Whether the reader, or the page, has turned motion off. The device's own
 * setting is separate; motionAllowed in motion.ts reads both. */
export function motionPaused(): boolean {
  return root().dataset.motion === "off";
}

export function pauseMotion(paused: boolean) {
  if (paused) root().dataset.motion = "off";
  else delete root().dataset.motion;
  save("motion", paused ? "off" : "on");
}

/** Restores the saved scheme and paused motion, and the saved theme and size
 * context unless `theme` or `context` is false, from ?theme= and ?context= first. Inline it in a blocking script
 * in <head>: a module script runs after the first paint, and the page would
 * draw once in the default look and then reflow. */
export function prefsPrePaint({ theme = true, context = true } = {}): string {
  const themes = theme ? JSON.stringify(THEMES) : "[]";
  const contexts = context ? JSON.stringify(CONTEXTS) : "[]";
  return `(()=>{try{var r=document.documentElement,q=new URLSearchParams(location.search),pick=function(list,key){var a=q.get(key),s=localStorage.getItem(key);return list.indexOf(a)>=0?a:list.indexOf(s)>=0?s:null};var t=pick(${themes},"theme");if(t&&t!=="rising")r.dataset.theme=t;var s=localStorage.getItem("scheme");if(s==="light"||s==="dark")r.dataset.scheme=s;if(localStorage.getItem("motion")==="off")r.dataset.motion="off";var c=pick(${contexts},"context");if(c)r.dataset.context=c}catch(e){}})();`;
}
