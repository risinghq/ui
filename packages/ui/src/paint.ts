// Scene colours are CSS strings, so a scene can take `var(--accent-9)` or a
// `light-dark()` pair from the theme. A palette resolves them against the
// canvas, caches the result, and calls back when the theme may have changed:
// an attribute on <html> or <body> (class, data-theme, style) or the OS colour
// scheme.

export type RGBA = [r: number, g: number, b: number, a: number];

export type Palette = {
  /** The colour as sRGB and alpha, each 0..1. Unparseable input is black. */
  rgba(css: string): RGBA;
  /** The colour as a string a 2D context accepts. */
  css(css: string): string;
  destroy(): void;
};

const PROBE = "--rising-color";
let registered = false;
let probe: CanvasRenderingContext2D | null | undefined;
const palettes = new Set<() => void>();
let stopWatching = () => {};

/**
 * Registered as a <color>, the property's computed value is the resolved
 * colour: var() substituted and light-dark() picked for the element's scheme.
 */
function register() {
  if (registered) return;
  registered = true;
  try {
    CSS.registerProperty({
      name: PROBE,
      syntax: "<color>",
      inherits: false,
      initialValue: "transparent",
    });
  } catch {
    // Already registered by another copy of this module.
  }
}

function resolve(el: Element, css: string): string {
  if (!(el instanceof HTMLElement) || !css.includes("(")) return css;
  register();
  el.style.setProperty(PROBE, css);
  const value = getComputedStyle(el).getPropertyValue(PROBE).trim();
  el.style.removeProperty(PROBE);
  return value || css;
}

function toRGBA(css: string): RGBA {
  probe ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  if (!probe) return [0, 0, 0, 1];
  probe.canvas.width = probe.canvas.height = 1;
  probe.fillStyle = "#000";
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 255] = probe.getImageData(0, 0, 1, 1).data;
  // Pixels are premultiplied on read-back; undo it so alpha stays separate.
  const k = a ? 255 / a : 0;
  return [(r * k) / 255, (g * k) / 255, (b * k) / 255, a / 255];
}

function notify() {
  for (const changed of palettes) changed();
}

function watch() {
  const observer = new MutationObserver(notify);
  const options = { attributes: true };
  observer.observe(document.documentElement, options);
  if (document.body) observer.observe(document.body, options);
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  scheme.addEventListener("change", notify);
  return () => {
    observer.disconnect();
    scheme.removeEventListener("change", notify);
  };
}

/** Resolves CSS colours against `el`; `changed` runs when they may differ. */
export function palette(el: Element, changed: () => void): Palette {
  const strings = new Map<string, string>();
  const colors = new Map<string, RGBA>();
  const clear = () => {
    strings.clear();
    colors.clear();
    changed();
  };
  if (palettes.size === 0) stopWatching = watch();
  palettes.add(clear);

  const css = (value: string) => {
    let hit = strings.get(value);
    if (hit === undefined) {
      hit = resolve(el, value);
      strings.set(value, hit);
    }
    return hit;
  };
  return {
    css,
    rgba(value) {
      let hit = colors.get(value);
      if (!hit) {
        hit = toRGBA(css(value));
        colors.set(value, hit);
      }
      return hit;
    },
    destroy() {
      palettes.delete(clear);
      if (palettes.size === 0) stopWatching();
    },
  };
}
