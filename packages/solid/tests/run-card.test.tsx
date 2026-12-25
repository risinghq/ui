import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { RunCard, type RunStep } from "../src/run-card.tsx";

const agents = [
  { value: "maker", label: "Maker", dots: "xxx .x. x.x" },
  { value: "critic", label: "Critic", dots: "xxx xxx .x.", color: "teal" },
];

const steps: RunStep[] = [
  { value: "make", agent: "maker", label: "Make", start: 0, end: 5 },
  {
    value: "check",
    agent: "critic",
    label: "Check",
    start: 6,
    end: 12,
    after: ["make"],
  },
];

test("the card reads out its steps, its counts and its state", () => {
  const html = renderToString(() => (
    <RunCard
      title="Ship it"
      agents={agents}
      steps={steps}
      elapsed={8}
      running
      progress={41.6}
      labels={{ active: "en curso" }}
      defaultOpen
    />
  ));
  expect(html).toContain('aria-expanded="true"');
  expect(html).toContain("Make, Maker, done");
  expect(html).toContain("Check, Critic, en curso");
  expect(html).toContain("8 s");
  expect(html).toMatch(/>1(<!--.*?-->)?\/1</);
  expect(html).toMatch(/>1(<!--.*?-->)?\/2</);
  expect(html).not.toContain('data-slot="menu-trigger"');
});
