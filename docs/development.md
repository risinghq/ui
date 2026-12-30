# Development

```sh
mise install
bun install
bun run dev
```

`bun run dev` serves the site with hot reload. [mise.toml](../mise.toml) pins
Bun and Node.

`apps/demo` imports the built entries, so run `bun run build:lib` before its dev
server or a typecheck on a fresh checkout. `bun run check` does this itself.

| Command             | Does                                                                   |
| ------------------- | ---------------------------------------------------------------------- |
| `mise run check`    | Everything below, then loads each built page in headless Chrome.       |
| `bun run check`     | Lint, typecheck, test, build, the size check and the page check.       |
| `bun run pages`     | Loads each built page: contrast in both schemes, links and errors.     |
| `bun run ties`      | Finds looks on built pages that depend on the order of two sheets.     |
| `bun run build`     | Builds the site into `apps/site/dist`.                                 |
| `bun run preview`   | Serves the built site, with every app in it.                           |
| `bun run build:lib` | Builds the `./build` and `./vite` entries into `packages/build/dist`.  |
| `bun run size`      | Compares each core entry's minified gzip size with `size-budget.json`. |
| `bun run fix`       | Applies oxlint fixes and oxfmt.                                        |
| `bun run vue`       | Writes the Vue components that come from the Solid ones.               |
| `bun run svelte`    | Writes the Svelte components, all of them from the Solid ones.         |
| `bun run deploy`    | Builds and publishes to ui.rising.sh. A push to `master` runs it.      |

## Changing a component

Change the Solid file and the React file, then run `bun run vue` and
`bun run svelte`. When the Vue file does not say it was written by a script,
change it by hand too.

## Size budgets

[`scripts/size.ts`](../scripts/size.ts) bundles each core entry with Vite,
minifies and gzips it. It also builds three small apps (one button, a form and
an admin page) in each framework, and counts the CSS and JS they pay for the
kit. It fails when a size grows more than 3% over
[`size-budget.json`](../size-budget.json). When the growth is intended, run
`bun run size --update` and commit the new budget.

## Releasing

Set the new `version` in `package.json`, merge it to `master`, then push a
matching annotated tag:

```sh
git tag -m v0.0.21 v0.0.21 && git push origin v0.0.21
```

[`release.yml`](../.github/workflows/release.yml) checks that the tag matches
the version, runs `bun run check` and publishes to npm with trusted publishing.
The workflow holds no npm token.
