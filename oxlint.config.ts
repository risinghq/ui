// Cloudflare's preset, with oxlint's own categories on top. A preset rule that
// is off here says why.

import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig, type OxlintConfig } from "oxlint";

type Rules = NonNullable<OxlintConfig["rules"]>;

const preset: Rules = cloudflare.rules;

const presetRules = (isPicked: (name: string) => boolean): Rules =>
  Object.fromEntries(Object.entries(preset).filter(([name]) => isPicked(name)));

const off = (names: string[]): Rules =>
  Object.fromEntries(names.map((name) => [name, "off"]));

const isReactRule = (name: string) => /^(react|@nkzw\/require-use)/.test(name);

// The Solid, Vue and Svelte parts look like broken React to these rules, and
// the last three come with oxlint's categories.
const reactRules: Rules = {
  ...presetRules(isReactRule),
  "react/jsx-no-constructed-context-values": "error",
  "react/no-array-index-key": "error",
  "react/no-unstable-nested-components": "error",
  // Some effects match the page to the part after every render.
  "@nkzw/require-use-effect-arguments": "off",
};

/** A different taste, with no defect behind it. */
const taste = off([
  "curly",
  "@typescript-eslint/array-type",
  "import-x/no-namespace",
  "import/consistent-type-specifier-style",
  "unicorn/consistent-function-scoping",
  "unicorn/numeric-separators-style",
  "unicorn/prefer-single-call",
  // It also strips the copy that turns a typed array or a string into a list.
  "unicorn/no-useless-spread",
  // They take away a `!` the Solid files need, a `void` that forces a layout,
  // and the node that `appendChild` returns.
  "typescript/no-unnecessary-type-assertion",
  "typescript/no-meaningless-void-operator",
  "unicorn/prefer-dom-node-append",
  "quality/no-array-filter-map",
  "quality/no-conditional-empty-object-spread",
  "quality/no-reflect-apply",
  "quality/no-reflect-get",
  "consistent-return",
  "no-promise-executor-return",
  "oxc/no-map-spread",
  "promise/always-return",
  "promise/no-callback-in-promise",
  "unicorn/no-array-reverse",
  "unicorn/no-array-sort",
  "typescript/consistent-return",
  "typescript/no-base-to-string",
  "typescript/no-redundant-type-constituents",
  "typescript/no-unnecessary-type-parameters",
  "typescript/no-unnecessary-type-arguments",
  "typescript/restrict-template-expressions",
  "typescript/use-unknown-in-catch-callback-variable",
]);

/**
 * The kit is where the widgets come from: it gives plain elements their roles,
 * keys and focus, and its browser tests press them.
 */
const widgets = off([
  "jsx-a11y/anchor-has-content",
  "jsx-a11y/anchor-is-valid",
  "jsx-a11y/click-events-have-key-events",
  "jsx-a11y/control-has-associated-label",
  "jsx-a11y/heading-has-content",
  "jsx-a11y/interactive-supports-focus",
  "jsx-a11y/label-has-associated-control",
  "jsx-a11y/media-has-caption",
  "jsx-a11y/no-autofocus",
  "jsx-a11y/no-noninteractive-element-interactions",
  "jsx-a11y/no-noninteractive-tabindex",
  "jsx-a11y/no-redundant-roles",
  "jsx-a11y/no-static-element-interactions",
  "jsx-a11y/prefer-tag-over-role",
  "jsx-a11y/role-has-required-aria-props",
]);

/** The kit reads the page, where only the code beside it knows the type. */
const pageReading = off([
  "@nkzw/no-instanceof",
  "typescript/no-non-null-assertion",
  "typescript/no-unsafe-type-assertion",
  "quality/no-chained-type-assertions",
  "quality/no-unknown-returns",
  "quality/no-unsafe-dictionary-type",
  "@typescript-eslint/no-misused-spread",
  "typescript/unbound-method",
]);

/**
 * The handlers of four frameworks, a style sheet's tree and the parts of the
 * canvas are `any` in their types.
 */
const anyTypes = off([
  "@typescript-eslint/no-explicit-any",
  "typescript/no-unsafe-argument",
  "typescript/no-unsafe-assignment",
  "typescript/no-unsafe-call",
  "typescript/no-unsafe-class-instance-assignment",
  "typescript/no-unsafe-member-access",
  "typescript/no-unsafe-return",
]);

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [...cloudflare.ignorePatterns, "**/dist/**"],
  // `bun run typecheck` reports the types, with the config of each framework.
  options: { typeCheck: false },
  categories: { correctness: "error", suspicious: "error", perf: "error" },
  rules: {
    ...off(Object.keys(reactRules)),
    ...taste,
    ...pageReading,
    ...widgets,
    ...anyTypes,
    eqeqeq: ["error", "always", { null: "ignore" }],
    "no-empty": ["error", { allowEmptyCatch: true }],
    // A listener or an `onClick` may be async: its caller ignores the promise.
    "typescript/no-misused-promises": ["error", { checksVoidReturn: false }],
    // Only windows have an origin, and the kit posts to workers.
    "unicorn/require-post-message-target-origin": "off",
    // TypeScript and svelte-check know the names that exist.
    "no-undef": "off",
    "react/react-in-jsx-scope": "off",
    "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
  },
  overrides: [
    {
      files: ["packages/react/**", "apps/site/src/react/**"],
      rules: reactRules,
    },
    {
      files: ["packages/react/src/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [
              {
                name: "react",
                importNames: ["useState"],
                message:
                  "Keep state with useReducer, useOwn or useFirst (own.ts).",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["packages/*/tests/**"],
      rules: {
        "react/button-has-type": "off",
        "typescript/no-implied-eval": "off",
      },
    },
    {
      files: [
        "scripts/{pages,sheet-ties}.ts",
        "packages/build/src/{focus,hover,reveal}.ts",
        "packages/{svelte,vue}/tests/demos.test.ts",
      ],
      rules: { "no-await-in-loop": "off" },
    },
    {
      // A tree draws itself inside itself.
      files: ["**/*.svelte"],
      rules: { "import/no-self-import": "off" },
    },
    {
      files: ["**/*.astro"],
      rules: { "import/no-unassigned-import": "off" },
    },
    {
      files: ["packages/react/src/{art,blocks,code,elements,comparison}.tsx"],
      rules: { "react/no-array-index-key": "off" },
    },
  ],
});
