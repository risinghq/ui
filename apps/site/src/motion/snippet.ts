// The code that draws a playground's effect with the options it holds, for
// plain TypeScript and for each framework adapter.
import type { Effect } from "./effects.ts";

export const FRAMEWORKS = [
  ["solid", "Solid"],
  ["react", "React"],
  ["vanilla", "TypeScript"],
] as const;

export type Framework = (typeof FRAMEWORKS)[number][0];

const literal = (value: unknown): string => JSON.stringify(value);

function object(options: Record<string, unknown>): string {
  const entries = Object.entries(options);
  if (!entries.length) return "";
  const parts = entries.map(([k, v]) => `${k}: ${literal(v)}`);
  const line = `{ ${parts.join(", ")} }`;
  return line.length <= 60 ? line : `{\n  ${parts.join(",\n  ")},\n}`;
}

// String props stay plain attributes; every other value is an expression.
const attr = (k: string, v: unknown): string =>
  typeof v === "string" ? `${k}=${literal(v)}` : `${k}={${literal(v)}}`;

function tag(
  name: string,
  options: Record<string, unknown>,
  children: string | null,
): string {
  const attrs = Object.entries(options).map(([k, v]) => attr(k, v));
  const inline = `<${name}${attrs.map((a) => ` ${a}`).join("")}`;
  const open =
    inline.length <= 60
      ? inline
      : `<${name}\n${attrs.map((a) => `  ${a}`).join("\n")}\n`;
  if (children === null) return `${open}${open === inline ? " " : ""}/>`;
  return `${open}>\n  ${children}\n</${name}>`;
}

/** The snippet for `effect` with `options`, in `framework`. */
export function snippet(
  effect: Effect,
  options: Record<string, unknown>,
  framework: Framework,
): string {
  const { name, component } = effect;
  const isShot = name === "shot";
  const children = isShot ? "<Dashboard />" : null;
  const opts = object(options);

  if (framework === "vanilla") {
    return isShot
      ? `import { shoot } from "@risinghq/ui/shot";

// frame holds set, the markup to film.
shoot(frame, set${opts ? `, ${opts}` : ""});`
      : `import { mount } from "@risinghq/ui";
import { ${name} } from "@risinghq/ui/${name}";

mount(${name}, canvas${opts ? `, ${opts}` : ""});`;
  }

  const from = `@risinghq/ui/${framework}/${name}`;
  return `import { ${component} } from "${from}";

${tag(component, options, children)}`;
}
