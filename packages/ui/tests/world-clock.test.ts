import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { handAngles, onTick, zoneTime } from "../src/world-clock.ts";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "document",
    Object.assign(new EventTarget(), { hidden: false }),
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("a zone reads its own day, not the machine's", () => {
  const now = Date.UTC(2026, 0, 6, 4, 5, 9);
  const lima = zoneTime(now, "America/Lima", { hour12: false });
  expect(lima).toMatchObject({ hour: 23, minute: 5, second: 9, time: "23:05" });
  expect(lima.note).toContain("Mon");
  expect(zoneTime(now, "Asia/Kathmandu").minute).toBe(50);
});

test("midnight is hour zero", () => {
  const now = Date.UTC(2026, 0, 6, 5);
  expect(zoneTime(now, "America/Lima", { hour12: false }).time).toBe("00:00");
  expect(handAngles(zoneTime(now, "America/Lima")).hour).toBe(0);
});

test("the hour hand moves with the minutes", () => {
  const at = zoneTime(Date.UTC(2026, 0, 6, 15, 30), "UTC");
  expect(handAngles(at)).toEqual({ hour: 105, minute: 180, second: 0 });
});

test("a tick lands on the minute and stops", () => {
  vi.setSystemTime(Date.UTC(2026, 0, 6, 15, 30, 42));
  const seen: number[] = [];
  const stop = onTick("minute", (now) =>
    seen.push(new Date(now).getUTCMinutes()),
  );
  vi.advanceTimersByTime(17_999);
  expect(seen).toEqual([30]);
  vi.advanceTimersByTime(1);
  expect(seen).toEqual([30, 31]);
  stop();
  vi.advanceTimersByTime(120_000);
  expect(seen).toHaveLength(2);
});
