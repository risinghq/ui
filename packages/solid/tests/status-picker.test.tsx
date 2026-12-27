import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { StatusPicker } from "../src/status-picker.tsx";

const OPTIONS = [
  { value: "online", label: "Online" },
  { value: "focus", label: "Focus" },
];

test("the dot says the status, and the closed row is out of reach", () => {
  const html = renderToString(() => (
    <StatusPicker label="Your status" options={OPTIONS} defaultValue="focus">
      <i />
    </StatusPicker>
  ));
  const dot = html.match(/<button[^>]*status-picker-dot[^>]*>/)![0];
  expect(dot).toMatch(/aria-label="Your status: Focus"/);
  const row = html.match(/<span[^>]*status-picker-row[^>]*>/)![0];
  expect(row).toMatch(/ inert/);
  const current = html.match(/<button[^>]*aria-checked="true"[^>]*>/g)!;
  expect(current).toHaveLength(1);
  expect(current[0]).toMatch(/aria-label="Focus"/);
});
