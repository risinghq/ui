import { Icon } from "@risinghq/ui/solid/icon";
import { RunCard } from "@risinghq/ui/solid/run-card";
import { Bot, SignalHigh } from "lucide";
import { createEffect, createSignal } from "solid-js";

import { FigmaMark, GithubMark, VercelMark } from "./marks.tsx";

const END = 29;
const REST = 3000;

const agents = [
  {
    value: "orchestrator",
    label: "Orchestrator",
    dots: ".x. xxx .x.",
    color: "light-dark(oklch(0.55 0.2 257), oklch(0.7 0.16 250))",
  },
  {
    value: "builder",
    label: "Builder",
    dots: "xxx .x. x.x",
    color: "light-dark(oklch(0.53 0.23 300), oklch(0.74 0.16 303))",
  },
  {
    value: "reviewer",
    label: "Reviewer",
    dots: "xxx xxx .x.",
    color: "light-dark(oklch(0.52 0.14 152), oklch(0.77 0.17 152))",
  },
];

const steps = [
  {
    value: "plan",
    agent: "orchestrator",
    label: "Plan issue",
    start: 0,
    end: 5.6,
  },
  {
    value: "build",
    agent: "builder",
    label: "Build pricing page",
    icon: () => <GithubMark />,
    start: 6.7,
    end: 17.7,
    after: ["plan"],
  },
  {
    value: "compare",
    agent: "reviewer",
    label: "Compare design",
    icon: () => <FigmaMark />,
    start: 12.2,
    end: 21.2,
    after: ["build"],
  },
  {
    value: "ship",
    agent: "orchestrator",
    label: "Ship preview",
    icon: () => <VercelMark />,
    start: 23,
    end: END,
    after: ["build", "compare"],
  },
];

export default function Basic() {
  const [run, setRun] = createSignal({ from: 11, running: true });
  const [time, setTime] = createSignal(11);

  // Stands in for the app's own report of a run, and begins it anew.
  createEffect(run, ({ from, running }) => {
    if (!running) {
      const rest = setTimeout(() => {
        setTime(0);
        setRun({ from: 0, running: true });
      }, REST);
      return () => clearTimeout(rest);
    }

    const began = performance.now() - from * 1000;
    const report = setInterval(() => {
      const now = Math.min((performance.now() - began) / 1000, END);
      setTime(now);
      if (now === END) setRun({ from: END, running: false });
    }, 500);
    return () => clearInterval(report);
  });

  return (
    <RunCard
      title="Ship pricing page"
      icon={<Icon icon={Bot} />}
      agents={agents}
      steps={steps}
      elapsed={run().from}
      running={run().running}
      progress={(time() / END) * 100}
      facts={[
        { label: "Priority", icon: <Icon icon={SignalHigh} />, value: "High" },
      ]}
      actions={[
        { value: "log", label: "Open the log" },
        { value: "stop", label: "Stop the run" },
      ]}
    />
  );
}
