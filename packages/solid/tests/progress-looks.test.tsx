import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { ProgressIconButton } from "../src/progress-icon-button.tsx";
import { ProgressSlideButton } from "../src/progress-slide-button.tsx";

const work = { busyLabel: "Saving", action: () => Promise.resolve() };

test("each look is one button, named by its label, before any script runs", () => {
  const icon = renderToString(() => (
    <ProgressIconButton label="Save" icon={<svg />} {...work} />
  ));
  expect(icon).toMatch(/<button [^>]*aria-label="Save"/);
  expect(icon).toMatch(/progress-icon-button-ring"[^>]*aria-hidden="true"/);

  const slide = renderToString(() => (
    <ProgressSlideButton label="Save" {...work} />
  ));
  expect(slide).toMatch(/<button [^>]*aria-label="Save"/);
  expect(slide).toMatch(/progress-slide-button-done"[^>]*aria-hidden="true"/);
});
