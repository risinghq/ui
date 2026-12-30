import { Icon } from "@risinghq/ui/solid/icon";
import { ProgressIconButton } from "@risinghq/ui/solid/progress-icon-button";
import { ArrowDown, RefreshCw } from "lucide";

const download = (report: (percent: number) => void) =>
  new Promise<void>((resolve) => {
    let percent = 10;
    const timer = setInterval(() => {
      percent += 2;
      report(percent);
      if (percent < 100) return;
      clearInterval(timer);
      resolve();
    }, 48);
  });

const sync = () => new Promise((resolve) => setTimeout(resolve, 3000));

export default function IconDemo() {
  return (
    <div class="ui-cluster" style={{ "--cluster-gap": "2rem" }}>
      <ProgressIconButton
        label="Download"
        busyLabel="Downloading"
        doneLabel="Downloaded"
        icon={<Icon icon={ArrowDown} />}
        action={download}
      />
      <ProgressIconButton
        label="Sync"
        busyLabel="Syncing"
        doneLabel="Synced"
        icon={<Icon icon={RefreshCw} />}
        action={sync}
        indeterminate
      />
    </div>
  );
}
