import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { StepNav } from "../src/step-nav.tsx";

const at = (step: number | null) => {
  const html = renderToString(() => (
    <StepNav count={3} step={step} onStepChange={() => {}} />
  ));
  const button = (name: string) =>
    html.match(new RegExp(`<button[^>]*step-nav-${name}[^>]*>`))![0];
  return {
    back: / inert/.test(button("back")),
    main: button("main").match(/aria-label="([^"]*)"/)![1],
    says: html
      .match(/role="status"[^>]*>(.*?)<\/span>/)![1]!
      .replaceAll(/<!--.*?-->/g, ""),
  };
};

test("names its button for the step, and hides the way back before the start", () => {
  expect(at(null)).toEqual({ back: true, main: "Start", says: "" });
  expect(at(0)).toEqual({ back: false, main: "Next", says: "Step 1 of 3" });
  expect(at(2)).toEqual({ back: false, main: "Finish", says: "Step 3 of 3" });
});
