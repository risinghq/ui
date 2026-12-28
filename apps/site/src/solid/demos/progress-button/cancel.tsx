import { ProgressCancelButton } from "@risinghq/ui/solid/progress-cancel-button";

/** Stands in for a download that can be stopped. */
function update(report: (percent: number) => void, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    let percent = 0;
    const timer = setInterval(() => {
      percent += 4;
      report(percent);
      if (percent < 100) return;
      clearInterval(timer);
      resolve();
    }, 200);
    signal.addEventListener("abort", () => clearInterval(timer));
  });
}

export default function Cancel() {
  return (
    <ProgressCancelButton
      label="Update"
      busyLabel="Updating"
      doneLabel="Updated"
      cancelLabel="Cancel the update"
      action={update}
    />
  );
}
