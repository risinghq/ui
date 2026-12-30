import { ProgressButton } from "@risinghq/ui/solid/progress-button";
import { createSignal } from "solid-js";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const upload = (report: (percent: number) => void) =>
  new Promise<void>((_, reject) => {
    let percent = 0;
    const timer = setInterval(() => {
      percent += 5;
      report(percent);
      if (percent < 60) return;
      clearInterval(timer);
      reject(new Error("The connection dropped at 60%. Try again."));
    }, 120);
  });

export default function States() {
  const [problem, setProblem] = createSignal("");

  return (
    <div class="ui-auto-grid" style={{ "--grid-min": "14rem", width: "100%" }}>
      <ProgressButton
        align="start"
        label="Connect"
        busyLabel="Connecting"
        doneLabel="Connected"
        action={() => wait(3000)}
        indeterminate
      />
      <div class="ui-stack" style={{ "--stack-gap": "0.5rem" }}>
        <ProgressButton
          align="start"
          label="Upload"
          busyLabel="Uploading"
          doneLabel="Uploaded"
          action={(report) => {
            setProblem("");
            return upload(report);
          }}
          onError={(error) => setProblem((error as Error).message)}
        />
        <p style={{ "min-height": "3em" }}>{problem()}</p>
      </div>
    </div>
  );
}
