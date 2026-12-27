import { ProgressSlideButton } from "@risinghq/ui/solid/progress-slide-button";

const backUp = (report: (percent: number) => void) =>
  new Promise<void>((resolve) => {
    let percent = 0;
    const timer = setInterval(() => {
      percent += 2;
      report(percent);
      if (percent < 100) return;
      clearInterval(timer);
      resolve();
    }, 55);
  });

export default function SlideDemo() {
  return (
    <ProgressSlideButton
      label="Back up"
      busyLabel="Backing up"
      action={backUp}
    />
  );
}
