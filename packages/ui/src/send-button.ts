// A button that waits before it sends, and takes it back when pressed again.
// The theme's send-button.css paints and moves it.
//
// The markup, inside the root:
//   [data-slot="send-button-control"]  the button; it holds
//     [data-slot="send-button-label"]    what it does
//     a "letters" element                  the seconds left
//   [data-slot="send-button-status"]   a live region, written here
// The root carries data-state: "waiting", "sending", "sent", or none at rest.
// --rest is the width of the label, and --wait the time it waits.

import { letters } from "./letters.ts";

export type SendWork = {
  /** What the button does. */
  label: string;
  /** What a press does while it waits, such as "Undo". */
  undoLabel: string;
  /** How many seconds it waits. */
  delay: number;
  /** Sends. Runs once the wait is over, never if it was taken back. */
  onSend: () => unknown;
  /** Runs when it is taken back. */
  onUndo?: () => void;
  /** Runs when sending fails, after the button is back. */
  onError?: (error: unknown) => void;
  /** What a screen reader hears at each turn. */
  busyLabel: string;
  undoneLabel: string;
  doneLabel: string;
  failedLabel: string;
};

/** A double click sends: its second press takes nothing back. */
const DOUBLE_PRESS = 400;
/** How long the tick stays. */
const SENT = 1400;

/** Starts the button in `root`. Returns the teardown, which sends nothing. */
export function sendButton(
  root: HTMLElement,
  read: () => SendWork,
): () => void {
  const slot = (name: string) =>
    root.querySelector<HTMLElement>(`[data-slot="send-button-${name}"]`)!;
  const control = slot("control");
  const label = slot("label");
  const status = slot("status");
  const count = letters(
    root.querySelector<HTMLElement>('[data-slot="letters"]')!,
  );
  const listening = new AbortController();
  const { signal } = listening;
  let pressedAt = 0;
  let endsAt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function show(state: "waiting" | "sending" | "sent" | undefined) {
    if (state) root.dataset.state = state;
    else delete root.dataset.state;
    const { undoLabel } = read();
    if (state === "waiting") control.setAttribute("aria-label", undoLabel);
    else control.removeAttribute("aria-label");
    control.setAttribute(
      "aria-disabled",
      String(state === "sending" || state === "sent"),
    );
  }

  function tick() {
    const left = endsAt - performance.now();
    if (left <= 0) return void send();
    const seconds = Math.ceil(left / 1000);
    count.set(String(seconds));
    timer = setTimeout(tick, left - (seconds - 1) * 1000);
  }

  function wait() {
    const { delay, busyLabel } = read();
    root.style.setProperty("--wait", `${delay}s`);
    count.write(String(Math.ceil(delay)));
    show("waiting");
    status.textContent = busyLabel;
    endsAt = performance.now() + delay * 1000;
    tick();
  }

  function undo() {
    clearTimeout(timer);
    show(undefined);
    const { onUndo, undoneLabel } = read();
    status.textContent = undoneLabel;
    onUndo?.();
  }

  async function send() {
    const { onSend, onError, doneLabel, failedLabel } = read();
    show("sending");

    try {
      await onSend();
      if (signal.aborted) return;
      status.textContent = doneLabel;
      show("sent");
      timer = setTimeout(() => show(undefined), SENT);
    } catch (error) {
      if (signal.aborted) return;
      status.textContent = failedLabel;
      show(undefined);
      if (onError) onError(error);
      else reportError(error);
    }
  }

  function press({ timeStamp }: MouseEvent) {
    const { state } = root.dataset;
    if (state === undefined) {
      pressedAt = timeStamp;
      wait();
    } else if (state === "waiting" && timeStamp - pressedAt >= DOUBLE_PRESS)
      undo();
  }

  const measuring = new ResizeObserver(() => {
    root.style.setProperty("--rest", `${label.offsetWidth}px`);
    root.setAttribute("data-ready", "");
  });
  measuring.observe(label);
  control.addEventListener("click", press, { signal });

  return () => {
    listening.abort();
    clearTimeout(timer);
    measuring.disconnect();
    show(undefined);
  };
}
