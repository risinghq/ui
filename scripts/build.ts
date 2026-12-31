// Builds the site, then every other app into it, and fails on a build
// warning. Astro and Vite only print warnings, so an unread one hid the one
// real error in a build log of several hundred.

import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";

/** Astro's `[WARN]` and Vite's `(!)` lines. */
const WARNING = /\[WARN\]|\(!\)/;

/** Runs a build step, echoing its output; exits on failure, returns its warnings. */
async function run([command, ...args]: [string, ...string[]]): Promise<
  string[]
> {
  const child = spawn(command, args, { stdio: ["inherit", "pipe", "inherit"] });
  const exited = once(child, "close");
  const warnings: string[] = [];
  for await (const line of createInterface({ input: child.stdout })) {
    console.log(line);
    if (WARNING.test(line)) warnings.push(line);
  }
  const [code] = await exited;
  if (code !== 0) process.exit(code ?? 1);
  return warnings;
}

// The apps write into the site's dist, so the site builds first.
const warnings = [
  ...(await run(["bun", "run", "--cwd", "apps/site", "build"])),
  ...(await run([
    "bun",
    "run",
    "--filter",
    "./apps/*",
    "--filter",
    "!site",
    "build",
  ])),
];
if (warnings.length > 0) {
  console.error(`\nbuild: ${warnings.length} warning(s); fix each cause:`);
  for (const line of warnings) console.error(`  ${line.trim()}`);
  process.exit(1);
}
