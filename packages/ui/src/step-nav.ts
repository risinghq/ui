// A button that starts a walk of several steps and parts into a way back, dots
// and a way on. The theme's step-nav.css paints and moves it.
//
// The markup, inside the root:
//   [data-slot="step-nav-main"]   starts, goes on and ends; it holds
//     [data-slot="step-nav-start"]  its label before the start
//   [data-slot="step-nav-next"]   the room of its label after the start
//   [data-slot="step-nav-back"]   goes back; inert before the start
// The root carries data-started once it has started. --start and --next are the
// two widths of the main button, measured here.

/** Runs the steps in `root`. Returns the teardown. */
export function stepNav(root: HTMLElement): () => void {
  const slot = (name: string) =>
    root.querySelector<HTMLElement>(`[data-slot="step-nav-${name}"]`)!;
  const main = slot("main");
  const start = slot("start");
  const next = slot("next");
  const back = slot("back");

  const measuring = new ResizeObserver(() => {
    root.style.setProperty("--start", `${start.offsetWidth}px`);
    root.style.setProperty("--next", `${next.offsetWidth}px`);
    root.setAttribute("data-ready", "");
  });
  measuring.observe(start);
  measuring.observe(next);

  // The way back leaves at the first step, and takes the focus with it: at
  // once, or by the next frame.
  let hadFocus = false;
  const keepFocus = new MutationObserver(() => {
    const { activeElement } = document;
    const isLost = activeElement === back || activeElement === document.body;
    if (back.inert && hadFocus && isLost) main.focus({ preventScroll: true });
  });
  keepFocus.observe(root, { attributeFilter: ["data-started"] });
  const listening = new AbortController();
  const { signal } = listening;
  back.addEventListener("focus", () => (hadFocus = true), { signal });
  back.addEventListener(
    "blur",
    ({ relatedTarget }) => (hadFocus = relatedTarget === null),
    { signal },
  );

  return () => {
    listening.abort();
    keepFocus.disconnect();
    measuring.disconnect();
  };
}
