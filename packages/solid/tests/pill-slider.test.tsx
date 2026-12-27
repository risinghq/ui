import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { PillSlider } from "../src/pill-slider.tsx";

test("is a named range that says its value, before any script runs", () => {
  const html = renderToString(() => (
    <PillSlider
      label="Trial length"
      min={2}
      max={7}
      defaultValue={3}
      format={(days) => `${days} days`}
      name="days"
    />
  ));
  const input = html.match(/<input[^>]*>/)![0];
  expect(input).toMatch(/aria-label="Trial length"/);
  expect(input).toMatch(/aria-valuetext="3 days"/);
  expect(input).toMatch(/value="3"/);
  expect(html).toMatch(/style="--at: ?0.2/);
  expect(html).toMatch(/letters"[^>]*>(<!--[^>]*-->)?3 days</);
});
