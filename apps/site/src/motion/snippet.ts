// The code that draws a playground's effect with the options it holds, for
// plain TypeScript and for each framework adapter.
import type { Effect } from "./effects.ts";

export const FRAMEWORKS = [
  ["vanilla", "TypeScript"],
  ["react", "React"],
  ["solid", "Solid"],
  ["svelte", "Svelte"],
  ["vue", "Vue"],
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

type Attr = (key: string, value: unknown) => string;

// String props stay plain attributes; every other value is an expression.
const jsx: Attr = (k, v) =>
  typeof v === "string" ? `${k}=${literal(v)}` : `${k}={${literal(v)}}`;

const vue: Attr = (k, v) =>
  typeof v === "string"
    ? `${k}=${literal(v)}`
    : `:${k}='${literal(v).replaceAll("'", "&#39;")}'`;

function tag(
  name: string,
  options: Record<string, unknown>,
  attr: Attr,
  children: string | null,
  indent = "",
): string {
  const attrs = Object.entries(options).map(([k, v]) => attr(k, v));
  const inline = `<${name}${attrs.map((a) => ` ${a}`).join("")}`;
  const open =
    inline.length + indent.length <= 60
      ? inline
      : `<${name}\n${attrs.map((a) => `${indent}  ${a}`).join("\n")}\n${indent}`;
  if (children === null) return `${open}${open === inline ? " " : ""}/>`;
  return `${open}>\n${indent}  ${children}\n${indent}</${name}>`;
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

  const from = `@risinghq/ui-${framework}/${name}`;
  if (framework === "svelte") {
    return `<script>
  import { ${component} } from "${from}";
</script>

${tag(component, options, jsx, isShot ? "<Dashboard />" : null)}`;
  }
  if (framework === "vue") {
    return `<script setup>
import { ${component} } from "${from}";
</script>

<template>
  ${tag(component, options, vue, children, "  ")}
</template>`;
  }
  return `import { ${component} } from "${from}";

${tag(component, options, jsx, children)}`;
}
