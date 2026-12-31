import type { Snippet } from "svelte";

import type { Choice } from "../choice.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`.
import type { CommandData } from "../command.ts";
import type { Content } from "../content.ts";

export type DocsLink = { title: string; href: string };
export type DocsGroup = { title: string; pages: DocsLink[] };
export type DocsHeading = { depth: number; slug: string; text: string };

export type DocsHeaderProps = {
  /** The site's name, beside the logo mark. */
  name: string;
  search: CommandData;
  /** Shown while the search is empty. */
  suggestions?: CommandData;
  /** Offers the size context select, for a kit that documents both. */
  contexts?: boolean;
  repository?: string;
};

export type DocsPageProps = {
  group: string;
  title: string;
  lead?: string;
  /** A line in small print under the lead, such as the page's byte cost. */
  note?: string;
  prev?: DocsLink;
  next?: DocsLink;
  /** The page's h2 and h3; the contents column shows from two. */
  headings?: DocsHeading[];
} & { children?: Snippet };

export type LinkCard = {
  href: string;
  title: string;
  text: string;
  /** A short label on the card's bottom edge, such as a category. */
  tag?: string;
};

/** Code longer than this many lines starts collapsed. */
export const OPEN_LINES = 24;

export type ExampleProps = {
  /** The source the preview runs, shown under it. */
  code: string;
  /** The file name over the code. */
  file?: string;
  /** Markup placed in the page as the preview. */
  html?: string;
  /** A full page in a browser frame, laid out against its own viewport and
   * scaled to the column by fitExamples. Used when there is no `html`. */
  src?: string;
  title?: string;
};

export type PlaygroundProps = {
  /** The live effect. */
  stage: Content;
  /** Fields bound to the effect's options. */
  controls: Content;
  /** Names the form that holds the controls. */
  label: string;
  /** Puts every control back to its first value. */
  onReset: () => void;
  /** The source that draws the effect as the controls set it. */
  code: string;
  /** Languages the code can be shown in. */
  languages: Choice[];
  language: string;
  onLanguageChange?: (language: string) => void;
};

export const BRAND_ROLES = [
  "surface",
  "surface-raised",
  "surface-sunken",
  "border",
  "border-strong",
  "fg",
  "fg-muted",
  "fg-subtle",
  "primary",
  "accent",
  "accent-fill",
  "accent-soft",
  "info",
  "success",
  "warning",
  "danger",
];
export const BRAND_SCALES: [name: string, steps: number][] = [
  ["accent", 12],
  ["neutral", 12],
  ["chart", 6],
];
export const BRAND_TYPE: [role: string, sample: string][] = [
  ["display", "Ship the quiet parts"],
  ["title", "A heading for a section"],
  ["subtitle", "A heading inside a card"],
  ["body", "Body copy sits at the base size and line height."],
  ["muted", "Muted text explains a field or a figure."],
  ["eyebrow", "Group label"],
  ["mono", "bun add @risinghq/ui"],
];
export const BRAND_RADII = [
  "radius-control-sm",
  "radius-control",
  "radius-field",
  "radius-chip",
  "radius-tab",
  "radius-card",
  "radius-shell",
];
export const BRAND_SURFACES = ["card", "raised", "sunken", "popover", "modal"];
export const BRAND_EASES = [
  "ease-out",
  "ease-in",
  "ease-in-out",
  "ease-spring",
];
export const BRAND_SPACE = [1, 2, 3, 4, 6, 8, 12, 16, 24];
