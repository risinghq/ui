import { expect, test } from "vitest";

import {
  activeAgent,
  glyphDots,
  runCounts,
  runLinks,
  runTicks,
  runTime,
  type RunStep,
} from "../src/run-card.ts";

const agents = ["lead", "maker", "critic"].map((value) => ({
  value,
  label: value,
  dots: "xxx xxx xxx",
}));

const steps: RunStep[] = [
  { value: "plan", agent: "lead", label: "Plan", start: 0, end: 5 },
  {
    value: "make",
    agent: "maker",
    label: "Make",
    start: 7,
    end: 18,
    after: ["plan"],
  },
  {
    value: "check",
    agent: "critic",
    label: "Check",
    start: 12,
    end: 20,
    after: ["make"],
  },
  {
    value: "ship",
    agent: "lead",
    label: "Ship",
    start: 22,
    end: 30,
    after: ["make", "check"],
  },
];

test("the agent at work is the one on the step begun last", () => {
  const at = [0, 6, 10, 13, 19, 21, 40];
  expect(at.map((now) => activeAgent(steps, now))).toEqual([
    "lead",
    "maker",
    "maker",
    "critic",
    "critic",
    "lead",
    "lead",
  ]);
});

test("a handoff counts once its step has begun, a step once it has ended", () => {
  expect(runCounts(steps, 13)).toEqual({
    steps: 4,
    stepsDone: 1,
    handoffs: 4,
    handoffsDone: 2,
  });
  expect(runCounts(steps, 30)).toMatchObject({ stepsDone: 4, handoffsDone: 4 });
});

test("a link leaves the end of a finished step and the side of a running one", () => {
  const links = Object.fromEntries(
    runLinks(steps, agents, 5).map((link) => [link.key, link.port]),
  );
  const second = 19;
  expect(links["plan make"]).toEqual({ x: 5 * second, y: 19 });
  expect(links["make check"]).toEqual({ x: 12 * second - 10, y: 57 + 12 });
  expect(links["check ship"]).toEqual({ x: 20 * second, y: 95 });
});

test("a link to a step that is not there is left out", () => {
  const orphan = { ...steps[0]!, after: ["gone"] };
  expect(runLinks([orphan], agents, 5)).toEqual([]);
});

test("ticks never fall before the run", () => {
  expect(runTicks(12, 5).slice(0, 3)).toEqual([0, 5, 10]);
  expect(runTicks(100, 5)[0]).toBe(55);
});

test("a runtime prints in seconds, then as a clock", () => {
  expect([13.9, 65, 3725].map(runTime)).toEqual(["13 s", "1:05", "1:02:05"]);
});

test("a glyph is drawn from its rows", () => {
  expect(glyphDots(".x. ... x..")).toEqual([
    { x: 4, y: 0 },
    { x: 0, y: 8 },
  ]);
});
