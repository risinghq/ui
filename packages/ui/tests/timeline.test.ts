import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { timeline } from "../src/timeline.ts";

describe("timeline", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("runs steps in time order and drops the rest on cancel", () => {
    const ran: string[] = [];
    const steps = timeline();
    steps.at(300, () => ran.push("answer"));
    steps.at(100, () => ran.push("thinking"));
    steps.at(500, () => ran.push("done"));

    vi.advanceTimersByTime(350);
    expect(ran).toEqual(["thinking", "answer"]);

    steps.cancel();
    vi.advanceTimersByTime(1000);
    expect(ran).toEqual(["thinking", "answer"]);
  });

  it("takes new steps after a cancel", () => {
    const ran: number[] = [];
    const steps = timeline();
    steps.at(100, () => ran.push(1));
    steps.cancel();
    steps.at(100, () => ran.push(2));
    vi.advanceTimersByTime(100);
    expect(ran).toEqual([2]);
  });
});
