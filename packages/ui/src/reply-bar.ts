// A bar of tools whose first one opens the bar into a field to write in and
// send. The theme's reply-bar.css paints and moves it.
//
// The markup, inside the root:
//   [data-slot="reply-bar-bar"]       the bar; it holds
//     [data-slot="reply-bar-opener"]    the button that opens and closes it
//     [data-slot="reply-bar-tools"]     the other tools
//     [data-slot="reply-bar-form"]      a <form inert>, the shell that widens:
//       [data-slot="reply-bar-input"]     the field
//       [data-slot="reply-bar-send"]      its submit button
//   [data-slot="reply-bar-end"]       what stands apart from the bar, if any
//   [data-slot="reply-bar-status"]    a live region, written here
// The root carries --room, its width, and data-state: "open", "busy", or none
// at rest.

export type ReplyBarWork = {
  /** Sends the text. The bar is busy until the promise settles. */
  action: (text: string) => Promise<unknown>;
  /** Runs when the action fails. The text is still in the field. */
  onError?: (error: unknown) => void;
  /** What a screen reader hears at each turn. */
  busyLabel: string;
  doneLabel: string;
  failedLabel: string;
};

/**
 * Starts the bar in `root`. `read` returns the work as it is now, so its labels
 * and action may change between sends. Returns the teardown.
 */
export function replyBar(
  root: HTMLElement,
  read: () => ReplyBarWork,
): () => void {
  const slot = <T extends HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-slot="reply-bar-${name}"]`);
  const opener = slot<HTMLButtonElement>("opener")!;
  const tools = slot("tools");
  const form = slot<HTMLFormElement>("form")!;
  const input = slot<HTMLInputElement>("input")!;
  const send = slot<HTMLButtonElement>("send")!;
  const end = slot("end");
  const status = slot("status")!;
  const listening = new AbortController();
  const { signal } = listening;

  const isOpen = () => root.dataset.state === "open";
  const isEmpty = () => input.value.trim() === "";

  function show(isShown: boolean) {
    if (isShown) root.dataset.state = "open";
    else delete root.dataset.state;
    opener.setAttribute("aria-expanded", String(isShown));
    form.inert = !isShown;
    for (const el of [tools, end]) if (el) el.inert = isShown;
  }

  function open() {
    status.textContent = "";
    show(true);
    // In the same turn as the press, or a phone keeps its keyboard down.
    input.focus({ preventScroll: true });
  }

  /** The text stays in the field, for the next time it opens. */
  function close() {
    // Before the form is inert, which would drop the focus.
    if (form.contains(document.activeElement))
      opener.focus({ preventScroll: true });
    show(false);
  }

  function setBusy(isBusy: boolean) {
    root.dataset.state = isBusy ? "busy" : "open";
    // `disabled` would drop the focus, and a phone's keyboard with it.
    input.readOnly = isBusy;
    if (isBusy) send.setAttribute("aria-disabled", "true");
    else send.removeAttribute("aria-disabled");
  }

  async function submit() {
    if (!isOpen()) return;
    if (isEmpty()) {
      input.focus();
      return;
    }
    const { action, onError, busyLabel, doneLabel, failedLabel } = read();
    setBusy(true);
    status.textContent = busyLabel;

    try {
      await action(input.value.trim());
    } catch (error) {
      if (signal.aborted) return;
      setBusy(false);
      status.textContent = failedLabel;
      if (onError) onError(error);
      else reportError(error);
      return;
    }

    if (signal.aborted) return;
    setBusy(false);
    status.textContent = doneLabel;
    input.value = "";
    close();
  }

  // CSS cannot know, inside the bar, how wide the root is.
  const measuring = new ResizeObserver(() =>
    root.style.setProperty("--room", `${root.offsetWidth}px`),
  );
  measuring.observe(root);

  opener.addEventListener(
    "click",
    () => {
      if (isOpen()) close();
      else if (!root.dataset.state) open();
    },
    { signal },
  );
  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      void submit();
    },
    { signal },
  );
  root.addEventListener(
    "keydown",
    (event) => {
      // Escape first ends the input of a word in Japanese or Chinese.
      if (event.key !== "Escape" || event.isComposing || !isOpen()) return;
      // A dialog around the bar stays open.
      event.preventDefault();
      event.stopPropagation();
      close();
    },
    { signal },
  );

  /** Leaving an empty field closes it. One with text in it waits. */
  function leave(target: EventTarget | null) {
    const isOutside = target instanceof Node && !root.contains(target);
    if (isOutside && isOpen() && isEmpty()) show(false);
  }
  document.addEventListener("pointerdown", (event) => leave(event.target), {
    signal,
  });
  root.addEventListener("focusout", (event) => leave(event.relatedTarget), {
    signal,
  });

  return () => {
    listening.abort();
    measuring.disconnect();
    if (root.dataset.state === "busy") setBusy(false);
    show(false);
    root.style.removeProperty("--room");
  };
}
