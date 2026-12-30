import { createSignal } from "solid-js";

import { type Reaction, Reactions } from "../../src/chat.tsx";
import { Dialog, DialogClose } from "../../src/dialog.tsx";
import { Drawer } from "../../src/drawer.tsx";
import { HoverCard } from "../../src/hover-card.tsx";
import { Popover } from "../../src/popover.tsx";
import { Search } from "../../src/search.tsx";
import { Toaster, toast } from "../../src/toast.tsx";
import { Tooltip } from "../../src/tooltip.tsx";

/** A dialog that says each change, with a button that closes it and one that
 * prevents that. */
export function Editing() {
  const [log, setLog] = createSignal("");
  return (
    <>
      <Dialog
        trigger="Edit"
        title="Edit the name"
        description="Shown to everyone"
        actions={
          <>
            <DialogClose>Cancel</DialogClose>
            <DialogClose onClick={(event) => event.preventDefault()}>
              Check
            </DialogClose>
          </>
        }
        onOpenChange={(open) => setLog((all) => `${all}${open},`)}
      >
        <input aria-label="Name" />
      </Dialog>
      <output>{log()}</output>
    </>
  );
}

/** An owner who holds the state, and refuses to close or to open. */
export function Refusing() {
  const [log, setLog] = createSignal("");
  const refuse = (open: boolean) => setLog((all) => `${all}${open},`);
  return (
    <>
      <Popover trigger="Share" title="Share" open={false} onOpenChange={refuse}>
        Link
      </Popover>
      <Dialog
        trigger="Unsaved"
        title="Unsaved"
        open={log().startsWith("true,")}
        onOpenChange={refuse}
      />
      <output>{log()}</output>
    </>
  );
}

export function Filtering() {
  return (
    <Drawer trigger="Filter" title="Filter" style={{ height: "300px" }}>
      Body
    </Drawer>
  );
}

export function Sharing() {
  return (
    <main>
      <Popover trigger="Share" title="Share">
        <input aria-label="Link" />
      </Popover>
      <button type="button">Next</button>
    </main>
  );
}

/** A hint inside a dialog, and a preview of a link. */
export function Resting() {
  return (
    <main>
      <Dialog trigger="Edit" title="Edit">
        <Tooltip content="Two minutes ago">Saved</Tooltip>
      </Dialog>
      <HoverCard trigger="Ada" href="#ada" delay={0} closeDelay={0}>
        Wrote the first program
      </HoverCard>
    </main>
  );
}

export function Toasting() {
  const [finish, setFinish] = createSignal<{ run: () => void }>();

  function undo() {
    return new Promise<void>((resolve) => {
      setFinish({ run: resolve });
    });
  }

  function replace() {
    toast.loading("Sending", { id: "mail" });
    toast.error("Could not send", { id: "mail" });
  }

  return (
    <main>
      <button type="button" onClick={() => toast("Saved")}>
        Save
      </button>
      <button
        type="button"
        onClick={() =>
          toast("Removed", { action: { label: "Undo", onAction: undo } })
        }
      >
        Remove
      </button>
      <button
        type="button"
        onClick={() =>
          toast.error("Sign in to save", {
            action: { label: "Sign in", href: "#sign-in" },
          })
        }
      >
        Keep
      </button>
      <button type="button" onClick={replace}>
        Send
      </button>
      <Dialog trigger="Edit" title="Edit">
        <button type="button" onClick={() => finish()?.run()}>
          Finish
        </button>
      </Dialog>
      <Toaster />
    </main>
  );
}

const THUMB = { emoji: "👍", label: "Thumbs up" };

/** A message nobody has reacted to yet. */
export function Reacting() {
  const [reactions, setReactions] = createSignal<Reaction[]>([]);
  return (
    <main>
      <Reactions
        reactions={reactions()}
        options={[THUMB]}
        onToggle={() => setReactions([{ ...THUMB, count: 1, mine: true }])}
      />
    </main>
  );
}

export function Searching() {
  return (
    <main>
      <input aria-label="Name" />
      <Search items={[{ value: "#alpha", label: "Alpha" }]} />
    </main>
  );
}
