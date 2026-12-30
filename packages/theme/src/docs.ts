// Behaviour for the page examples in docs.css. A framed page lays out at a
// desktop width and is scaled down to the column, at its full height, so a
// landing page shows whole instead of cut at a fixed frame height. A column
// narrower than a phone breakpoint shows the page at its own width, as a phone
// would, in a screen-tall frame that scrolls.

/** The width a framed page lays out at in a wide column. */
const DESKTOP = 1280;
/** Below this column width the page lays out at the column's width. */
const PHONE = 640;
/** The framed viewport's height, as a share of its width, clamped. */
const ASPECT = 0.625;
const MIN_HEIGHT = 560;
const PHONE_HEIGHT = 720;

function fit(view: HTMLElement, frame: HTMLIFrameElement) {
  const width = view.clientWidth;
  if (width === 0) return;
  const phone = width < PHONE;
  const layout = phone ? width : Math.max(width, DESKTOP);
  const viewport = phone
    ? PHONE_HEIGHT
    : Math.max(MIN_HEIGHT, Math.round(layout * ASPECT));
  frame.style.width = `${layout}px`;
  frame.style.height = `${viewport}px`;
  // A shell sized to the viewport keeps this height; a document grows past
  // it. Measuring at the viewport height first keeps a 100dvh section from
  // growing with the frame. A document that is still loading may have no root
  // element yet; the frame's load event measures it again.
  const root = frame.contentDocument?.documentElement as HTMLElement | null;
  const content = root?.scrollHeight ?? 0;
  const height = phone ? viewport : Math.max(viewport, content);
  const scale = width / layout;
  frame.style.height = `${height}px`;
  frame.style.scale = String(scale);
  view.style.height = `${height * scale}px`;
}

function watch(view: HTMLElement) {
  const frame = view.querySelector("iframe");
  if (!frame || view.hasAttribute("data-fitted")) return;
  view.setAttribute("data-fitted", "");
  const refit = () => fit(view, frame);
  const resize = new ResizeObserver(refit);
  resize.observe(view);
  const attach = () => {
    refit();
    const body = frame.contentDocument?.body;
    if (body) resize.observe(body);
  };
  frame.addEventListener("load", attach);
  if (frame.contentDocument?.readyState === "complete") attach();
}

/** Fits every page example on the page to its column. Call it once the
 * examples are in the document; a second call fits only new ones. */
export function fitExamples() {
  for (const view of document.querySelectorAll<HTMLElement>(
    ".ui-example-viewport",
  ))
    watch(view);
}
