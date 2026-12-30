// A panel that opens and closes in the page, such as an accordion's. A closed
// panel stays in the page under hidden="until-found", so the browser's search
// and a link to a heading inside reach its text and open it.
//
// The stylesheet moves it: `size` names the property that holds the panel's
// height while it moves, data-starting-style marks its first frame and
// data-ending-style its way out. A stylesheet that moves nothing gets a panel
// that opens and closes at once.
//
// The page draws the first state itself, with or without the attribute.

export const CLOSED = "until-found";

export type Panel = {
  open: () => void;
  close: () => void;
  stop: () => void;
};

/** `onFind` runs when the browser is about to show text inside the panel. */
export function createPanel(
  el: HTMLElement,
  size: `--${string}`,
  onFind: () => void,
): Panel {
  let moves = 0;

  // React can only write a bare `hidden`, which search does not look into.
  if (el.hidden) el.setAttribute("hidden", CLOSED);

  /** Runs `finish` when the panel comes to rest, unless it turned around. */
  async function whenStill(finish: () => void) {
    moves += 1;
    const move = moves;
    await Promise.allSettled(el.getAnimations().map((a) => a.finished));
    if (move === moves) finish();
  }

  /** Makes the browser take the styles set so far as the start of a move. */
  const settleStyles = () => el.offsetHeight;

  function open() {
    const wasHidden = Boolean(el.hidden);
    el.removeAttribute("hidden");
    el.removeAttribute("data-ending-style");
    el.style.setProperty(size, `${el.scrollHeight}px`);

    if (wasHidden) {
      el.setAttribute("data-starting-style", "");
      settleStyles();
      el.removeAttribute("data-starting-style");
    }

    void whenStill(() => el.style.removeProperty(size));
  }

  function close() {
    if (el.hidden) return;
    leaveFocus(el);
    el.style.setProperty(size, `${el.offsetHeight}px`);
    settleStyles();
    el.setAttribute("data-ending-style", "");

    void whenStill(() => {
      el.setAttribute("hidden", CLOSED);
      el.removeAttribute("data-ending-style");
      el.style.removeProperty(size);
    });
  }

  el.addEventListener("beforematch", onFind);

  function stop() {
    moves += 1;
    el.removeEventListener("beforematch", onFind);
  }

  return { open, close, stop };
}

/** Hands a focus inside the panel to the button that names it. */
function leaveFocus(el: HTMLElement) {
  if (!el.contains(document.activeElement)) return;
  const name = el.getAttribute("aria-labelledby");
  if (name) document.getElementById(name)?.focus();
}
