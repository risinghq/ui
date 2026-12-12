// The reader's look: the named theme, the colour scheme and the size context.
// Each is an attribute on <html> and a localStorage entry, so it persists
// across pages. The default theme, "rising", sets no attribute, and a scheme
// left unset follows the device.

export const THEMES = [
  "rising",
  "dusk",
  "ember",
  "editorial",
  "sage",
  "oat",
  "cobalt",
  "ink",
  "civic",
  "growth",
  "earshot",
  "work360",
  "safeapp",
  "rising-sh",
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
  if (set === "light" || set === "dark") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function setScheme(scheme: Scheme) {
  root().dataset.scheme = scheme;
  save("scheme", scheme);
}

export function getContext(): Context {
  return root().dataset.context === "site" ? "site" : "app";
}

export function setContext(context: Context) {
  root().dataset.context = context;
  save("context", context);
}

/** Restores the saved theme and scheme, and the size context when `context`
 * is set, from ?theme= and ?context= first. Inline it in a blocking script
 * in <head>: a module script runs after the first paint, and the page would
 * draw once in the default look and then reflow. */
export function prefsPrePaint({ context = true } = {}): string {
  const contexts = context ? JSON.stringify(CONTEXTS) : "[]";
  return `(()=>{try{var r=document.documentElement,q=new URLSearchParams(location.search),pick=function(list,key){var a=q.get(key),s=localStorage.getItem(key);return list.indexOf(a)>=0?a:list.indexOf(s)>=0?s:null};var t=pick(${JSON.stringify(THEMES)},"theme");if(t&&t!=="rising")r.dataset.theme=t;var s=localStorage.getItem("scheme");if(s==="light"||s==="dark")r.dataset.scheme=s;var c=pick(${contexts},"context");if(c)r.dataset.context=c}catch(e){}})();`;
}
