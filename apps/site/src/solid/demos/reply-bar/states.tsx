import { Icon } from "@risinghq/ui/solid/icon";
import { ReplyBar } from "@risinghq/ui/solid/reply-bar";
import { Bookmark, Pencil, Share2 } from "lucide";
import { createSignal } from "solid-js";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function States() {
  const [message, setMessage] = createSignal("The first try fails.");
  let tries = 0;

  async function save(note: string) {
    setMessage("");
    await wait(1200);
    if (++tries % 2) throw new Error("You are offline. Send it again.");
    setMessage(`Saved: ${note}`);
  }

  return (
    <div
      class="ui-stack"
      style={{
        width: "100%",
        "--stack-gap": "0.75rem",
        "--reply-bar-width": "min(100%, 22rem)",
      }}
    >
      <ReplyBar
        label="Add a note"
        icon={<Icon icon={Pencil} />}
        sendLabel="Save"
        busyLabel="Saving"
        doneLabel="Saved"
        failedLabel="Not saved"
        action={save}
        onError={(error) => setMessage((error as Error).message)}
      >
        <button type="button" aria-label="Bookmark">
          <Icon icon={Bookmark} />
        </button>
        <button type="button" aria-label="Share">
          <Icon icon={Share2} />
        </button>
      </ReplyBar>
      <p style={{ "min-height": "3em" }}>{message()}</p>
    </div>
  );
}
