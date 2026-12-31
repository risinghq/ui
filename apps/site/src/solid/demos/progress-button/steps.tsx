import {
  ProgressStepsButton,
  type ProgressStep,
} from "@risinghq/ui/solid/progress-steps-button";

const run =
  (points: number[], pause: number) => (report: (percent: number) => void) =>
    new Promise<void>((resolve) => {
      let next = 0;
      const timer = setInterval(() => {
        if (next === points.length) {
          clearInterval(timer);
          resolve();
          return;
        }
        report(points[next]!);
        next += 1;
      }, pause);
    });

const STEPS: ProgressStep[] = [
  {
    label: "Update",
    busyLabel: "Downloading the update",
    action: run([8, 24, 37, 58, 72, 91, 99], 380),
  },
  {
    label: "Install",
    busyLabel: "Installing",
    action: run([12, 27, 45, 63, 80, 100], 300),
    show: "ring",
  },
  {
    label: "Restart",
    busyLabel: "Restarting",
    doneLabel: "Restarted",
    action: () => new Promise((resolve) => setTimeout(resolve, 1800)),
    indeterminate: true,
  },
];

export default function StepsDemo() {
  return <ProgressStepsButton steps={STEPS} />;
}
