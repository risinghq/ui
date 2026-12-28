// A field that keeps a secret covered. Its button shows the secret for a few
// seconds, while a ring round the button runs out, and copies it meanwhile. The
// theme's secret-field.css paints and moves it.
//
// The markup, inside the root:
//   [data-slot="secret-field-covered"]  the covered text, for a screen reader,
//                                       and for the eye until data-ready
//   [data-slot="secret-field-text"]     empty: a [data-slot="letters"] for each
//                                       word of the secret is made here
//   [data-slot="secret-field-button"]   shows, then copies
//   [data-slot="secret-field-status"]   a live region, written here
// The root carries data-state: "shown", "copied", or none while covered, and
// --hide-after. The secret is in the page only while it is shown.

import { letters } from "./letters.ts";

export type SecretFieldWork = {
  value: string;
  /** How long it stays, in ms. */
  hideAfter: number;
  /** Names the button: first to show, then to copy. */
  showLabel: string;
  copyLabel: string;
  /** What a screen reader hears. */
  copiedLabel: string;
  failedLabel: string;
  hiddenLabel: string;
};

/** The ring starts to run out once it and the text are there. */
const COMING_IN = 450;
/** How long the tick stays. */
const COPIED = 830;

const COVER = "×";

/**
 * Covers all but the first and the last word, as on a bank card. A secret with
 * fewer than three words is covered whole.
 */
export function coverSecret(value: string): string {
  const words = value.split(" ");
  const isEnd = (at: number) => at === 0 || at === words.length - 1;
  return words
    .map((word, at) =>
      words.length > 2 && isEnd(at) ? word : word.replaceAll(/./gu, COVER),
    )
    .join(" ");
}

/**
 * Starts the field in `root`. `read` returns the work as it is now. Returns the
 * teardown.
 */
export function secretField(
  root: HTMLElement,
  read: () => SecretFieldWork,
): () => void {
  const slot = (part: string) =>
    root.querySelector<HTMLElement>(`[data-slot="secret-field-${part}"]`)!;
  const covered = slot("covered");
  const text = slot("text");
  const button = slot("button");
  const status = slot("status");
  const listening = new AbortController();
  let words: ReturnType<typeof letters>[] = [];
  let timer = 0;

  const coveredText = () => covered.textContent.trim();

  /** Draws the covered text afresh. */
  function build() {
    const parts = coveredText().split(" ");
    const els = parts.map(() => {
      const el = document.createElement("span");
      el.dataset.slot = "letters";
      return el;
    });
    text.replaceChildren(...els);
    words = els.map(letters);
    words.forEach((word, at) => word.write(parts[at]!));
  }

  /** Changes each word. What has more words than are drawn ends in the last. */
  function write(next: string) {
    const parts = next.split(" ");
    const last = words.length - 1;
    words.forEach((word, at) =>
      word.set(at === last ? parts.slice(at).join(" ") : (parts[at] ?? "")),
    );
  }

  function wait(time: number) {
    clearTimeout(timer);
    timer = window.setTimeout(hide, time);
  }

  function name() {
    const { showLabel, copyLabel } = read();
    button.setAttribute(
      "aria-label",
      root.dataset.state ? copyLabel : showLabel,
    );
  }

  function show() {
    const { value, hideAfter } = read();
    root.style.setProperty("--hide-after", `${hideAfter}ms`);
    root.dataset.state = "shown";
    write(value);
    status.textContent = value;
    name();
    wait(COMING_IN + hideAfter);
  }

  function hide() {
    clearTimeout(timer);
    if (!root.dataset.state) return;
    delete root.dataset.state;
    write(coveredText());
    status.textContent = read().hiddenLabel;
    name();
  }

  async function copy() {
    const { value, copiedLabel, failedLabel } = read();
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      status.textContent = failedLabel;
      return;
    }
    // It may have been covered meanwhile.
    if (root.dataset.state !== "shown") return;
    root.dataset.state = "copied";
    status.textContent = copiedLabel;
    wait(COPIED);
  }

  function press({ detail }: MouseEvent) {
    // A double click shows the secret, and does not copy it too.
    if (detail > 1) return;
    if (!root.dataset.state) show();
    else if (root.dataset.state === "shown") void copy();
  }

  // Another secret starts covered.
  const changing = new MutationObserver(() => {
    hide();
    build();
  });
  changing.observe(covered, {
    childList: true,
    characterData: true,
    subtree: true,
  });
  build();
  name();
  root.setAttribute("data-ready", "");
  button.addEventListener("click", press, { signal: listening.signal });

  return () => {
    listening.abort();
    changing.disconnect();
    hide();
    text.replaceChildren();
    root.removeAttribute("data-ready");
  };
}
