import { ProgressButton } from "@risinghq/ui/solid/progress-button";

/** Stands in for a download that says how far it is. */
const update = (report: (percent: number) => void) =>
  new Promise<void>((resolve) => {
    let percent = 0;
    const timer = setInterval(() => {
      percent += 2;
      report(percent);
      if (percent < 100) return;
      clearInterval(timer);
      resolve();
    }, 60);
  });

export default function Basic() {
  return (
    <ProgressButton
      label="Update"
      busyLabel="Updating"
      doneLabel="Updated"
      action={update}
    />
  );
}
