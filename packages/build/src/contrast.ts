/**
 * Checks a compiled theme's text roles against WCAG 2 contrast, in each colour
 * scheme the theme allows. It reads the `:root` tokens of a minified sheet,
 * resolves each role to a colour with lightningcss, lays a translucent colour
 * over its ground in sRGB, as a browser paints it, and computes the ratio.
 */
import {
  ROOT_IN_LAYERS,
  definitions,
  lastCall,
  minify,
  substitute,
} from "./scan.ts";

export type Scheme = "light" | "dark";

export interface ContrastPair {
  fg: string;
  bg: string;
  min: number;
}

export interface ContrastFailure extends ContrastPair {
  scheme: Scheme;
  ratio: number;
}

/** The roles components set text on, with the WCAG AA ratio for body text. */
export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  { fg: "--fg", bg: "--surface", min: 4.5 },
  { fg: "--fg-muted", bg: "--surface", min: 4.5 },
  { fg: "--fg-subtle", bg: "--surface", min: 4.5 },
  { fg: "--accent", bg: "--surface", min: 4.5 },
  { fg: "--danger", bg: "--surface", min: 4.5 },
  { fg: "--on-primary", bg: "--primary", min: 4.5 },
  { fg: "--on-accent", bg: "--accent-fill", min: 4.5 },
  { fg: "--on-danger", bg: "--danger-fill", min: 4.5 },
];

type Rgba = [number, number, number, number];

const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi;

/**
 * The last `:root` value of every custom property in `scheme`, with `var()`
 * resolved. A target without `light-dark()` makes lightningcss lower it to
 * `var(--lightningcss-light,A)var(--lightningcss-dark,B)` and flip the two
 * toggles per scheme: the active one is unset, so its fallback applies, and
 * the other is empty. The toggles are set here the way that scheme sets them.
 */
function rootTokens(css: string, scheme: Scheme): Map<string, string> {
  const raw = new Map<string, string>();
  for (const def of definitions(css))
    if (ROOT_IN_LAYERS.test(def.rule)) raw.set(def.name, def.value);
  raw.delete(`--lightningcss-${scheme}`);
  raw.set(`--lightningcss-${scheme === "light" ? "dark" : "light"}`, "");
  const resolved = new Map<string, string>();
  const resolveText = (text: string, seen: Set<string>): string =>
    substitute(text, (read) => {
      const inner = resolve(read.name, seen);
      if (inner !== undefined) return inner;
      return read.fallback === undefined
        ? undefined
        : resolveText(read.fallback, seen);
    });
  const resolve = (name: string, seen: Set<string>): string | undefined => {
    if (resolved.has(name)) return resolved.get(name);
    const value = raw.get(name);
    if (value === undefined || seen.has(name)) return undefined;
    const out = resolveText(value, new Set(seen).add(name));
    resolved.set(name, out);
    return out;
  };
  for (const name of raw.keys()) resolve(name, new Set());
  return resolved;
}

/** The schemes the sheet's last `:root` `color-scheme` allows. */
function schemes(css: string): Scheme[] {
  const last =
    definitions(css, /^color-scheme/)
      .filter((def) => ROOT_IN_LAYERS.test(def.rule))
      .at(-1)?.value ?? "normal";
  const allowed = (["light", "dark"] as const).filter((scheme) =>
    last.includes(scheme),
  );
  return allowed.length ? allowed : ["light"];
}

/** The value with every `light-dark()` replaced by the branch for `scheme`. */
function inScheme(value: string, scheme: Scheme): string {
  for (let call = lastCall(value, "light-dark"); call;) {
    const branch = scheme === "light" ? call.first : call.second;
    value = value.slice(0, call.start) + branch + value.slice(call.end);
    call = lastCall(value, "light-dark");
  }
  return value;
}

/** CIE Lab (D50) to gamma-encoded sRGB, through CSS Color 4's matrices. */
function labToSrgb(l: number, a: number, b: number): [number, number, number] {
  const kappa = 24389 / 27;
  const epsilon = 216 / 24389;
  const fy = (l + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const inverse = (f: number) =>
    f ** 3 > epsilon ? f ** 3 : (116 * f - 16) / kappa;
  const x50 = (inverse(fx) * 0.3457) / 0.3585;
  const y50 = l > kappa * epsilon ? fy ** 3 : l / kappa;
  const z50 = (inverse(fz) * (1 - 0.3457 - 0.3585)) / 0.3585;
  const x =
    0.955473421488075 * x50 -
    0.02309845494876471 * y50 +
    0.06325924320057072 * z50;
  const y =
    -0.0283697093338637 * x50 +
    1.0099953980813041 * y50 +
    0.021041441191917323 * z50;
  const z =
    0.012314014864481998 * x50 -
    0.020507649298898964 * y50 +
    1.330365926242124 * z50;
  const linear = [
    3.2409699419045226 * x - 1.537383177570094 * y - 0.4986107602930034 * z,
    -0.9692436362808796 * x + 1.8759675015077202 * y + 0.04155505740717559 * z,
    0.05563007969699366 * x - 0.20397695888897652 * y + 1.0569715142428786 * z,
  ];
  const encode = (c: number) => {
    const clamped = Math.min(1, Math.max(0, c));
    return clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * clamped ** (1 / 2.4) - 0.055;
  };
  return [encode(linear[0]!), encode(linear[1]!), encode(linear[2]!)];
}

/**
 * The colour lightningcss computes for a value, or undefined if it cannot.
 * An old target makes it print a `lab()` fallback for any colour it can
 * compute, which the relative colour turns a keyword into.
 */
function color(value: string): Rgba | undefined {
  const css = minify(`a{color:oklch(from ${value} l c h/alpha)}`, {
    chrome: 60 << 16,
  });
  const lab = /lab\(([^)]*)\)/.exec(css)?.[1];
  if (!lab) return undefined;
  const [l = 0, a = 0, b = 0, alpha = 1] = (lab.match(NUMBER) ?? []).map(
    Number,
  );
  return [...labToSrgb(l, a, b), lab.includes("/") ? alpha : 1];
}

/** `top` painted over `ground`, both in gamma-encoded sRGB. */
function over(top: Rgba, ground: Rgba): Rgba {
  const a = top[3];
  return [
    top[0] * a + ground[0] * (1 - a),
    top[1] * a + ground[1] * (1 - a),
    top[2] * a + ground[2] * (1 - a),
    1,
  ];
}

function luminance([r, g, b]: Rgba): number {
  const linear = (c: number) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

export function contrastRatio(fg: Rgba, bg: Rgba): number {
  const page: Rgba = [1, 1, 1, 1];
  const ground = over(bg, page);
  const [a, b] = [luminance(over(fg, ground)), luminance(ground)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * The pairs that fall short in the sheet. A pair whose roles the sheet does
 * not set, or sets to something lightningcss cannot compute, is skipped.
 */
export function checkContrast(
  css: string,
  pairs: readonly ContrastPair[] = CONTRAST_PAIRS,
): ContrastFailure[] {
  const sheet = minify(css);
  const failures: ContrastFailure[] = [];
  for (const scheme of schemes(sheet)) {
    const tokens = rootTokens(sheet, scheme);
    const colorOf = (name: string) => {
      const value = tokens.get(name);
      return value === undefined ? undefined : color(inScheme(value, scheme));
    };
    for (const pair of pairs) {
      const [fg, bg] = [colorOf(pair.fg), colorOf(pair.bg)];
      if (!fg || !bg) continue;
      const ratio = contrastRatio(fg, bg);
      if (ratio < pair.min) failures.push({ ...pair, scheme, ratio });
    }
  }
  return failures;
}
