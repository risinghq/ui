import { Box3, Vector3 } from "three";
import { expect, test } from "vitest";

import { run } from "./run.ts";

const examples = import.meta.glob<string>("../../examples/space/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
});

function sizeOf(source: string) {
  const bounds = new Box3().setFromObject(run(source).model);
  return bounds.getSize(new Vector3()).toArray();
}

test.each(Object.entries(examples))("%s builds a solid model", (_, source) => {
  expect(Math.min(...sizeOf(source))).toBeGreaterThan(0.05);
});

test("an exported motion comes back with the model it moves", () => {
  const { motion } = run(examples["../../examples/space/fan.ts"]);
  expect(motion?.duration).toBe(2);
});

test("an import can be renamed", () => {
  const source = `import { box as block } from "@risinghq/ui/space";
export default block([1, 2, 3], "red");`;
  expect(sizeOf(source)).toEqual([1, 2, 3]);
});

test("a module with no model, or an unknown import, says what to write", () => {
  expect(() => run("const a = 1;")).toThrow("Export a model");
  expect(() => run(`import { a } from "elsewhere";`)).toThrow(
    'not "elsewhere"',
  );
});
