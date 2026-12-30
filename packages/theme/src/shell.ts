// Behaviour for the shells in shell.css and layout.css: the menu button,
// the sidebar collapse, the sidebar and panel resize and a site header that hides on
// scroll. Every listener sits on the
// document, so markup a framework renders after the call works too, and all
// state is an attribute or a custom property on <html>.

const OPEN = "data-nav-open";
const COLLAPSED = "data-nav-collapsed";
const COLLAPSED_KEY = "nav-collapsed";
const PANEL_KEY = "panel-width";
const SIDEBAR_KEY = "sidebar-width";
const STEP = 16;

// Each page of a multi-page site renders a new sidebar at the top of its
// scroll. These two keep its position across the load: one saves it when the
// page hides, the other puts it back before the first frame and then brings
// the current link into view if the saved position hides it. Both are
// self-contained, because sidebarPrePaint inlines their source. A framed
// document, such as an embedded example, shares the page's sessionStorage, so
// it neither saves nor reads the position.
function saveSidebarScroll() {
  const sidebar = document.querySelector(".ui-app-sidebar");
  if (!sidebar || self !== top) return;
  try {
    sessionStorage.setItem("nav-scroll", String(sidebar.scrollTop));
  } catch {}
}

function restoreSidebarScroll() {
  const sidebar = document.querySelector<HTMLElement>(".ui-app-sidebar");
  if (!sidebar || sidebar.hasAttribute("data-scroll-restored")) return;
  sidebar.setAttribute("data-scroll-restored", "");
  try {
    if (self === top)
      sidebar.scrollTop = Number(sessionStorage.getItem("nav-scroll")) || 0;
  } catch {}
  const current = sidebar.querySelector<HTMLElement>('[aria-current="page"]');
  if (!current) return;
  const box = sidebar.getBoundingClientRect();
  const link = current.getBoundingClientRect();
  if (link.top < box.top) sidebar.scrollTop += link.top - box.top;
  else if (link.bottom > box.bottom)
    sidebar.scrollTop += link.bottom - box.bottom;
}

/** Keeps the sidebar's scroll position across page loads. Inline it in a
 * blocking script in <head>: it restores in the frame callback before the
 * first paint, once the parser has reached the sidebar. startShell does the
 * same for a site that does not inline it, after its script runs. */
export const sidebarPrePaint = `addEventListener("pagehide",${saveSidebarScroll});requestAnimationFrame(${restoreSidebarScroll});`;

/** Restores the saved collapse, panel and sidebar widths, and sidebar scroll. Inline it in
 * a blocking script in <head>, so the shell paints at its saved size instead
 * of shifting once a module script runs. */
export const shellPrePaint = `try{var r=document.documentElement;if(localStorage.getItem("${COLLAPSED_KEY}")==="1")r.setAttribute("${COLLAPSED}","");var w=Number(localStorage.getItem("${PANEL_KEY}"));if(w>0)r.style.setProperty("--panel-width",w+"px");w=Number(localStorage.getItem("${SIDEBAR_KEY}"));if(w>0)r.style.setProperty("--sidebar-width",w+"px")}catch(e){}${sidebarPrePaint}`;

const root = () => document.documentElement;

function setOpen(open: boolean) {
  root().toggleAttribute(OPEN, open);
  for (const toggle of document.querySelectorAll("[data-nav-toggle]")) {
    toggle.setAttribute("aria-expanded", String(open));
  }
  if (!open) unfence();
}

let opener: HTMLElement | undefined;
let fenced: Element[] = [];

/** Makes everything inert except the `kept` elements, which must not hold
 * one another. An element the page made inert itself is left out, so closing
 * does not release it. */
function fence(kept: Element[]) {
  for (const element of kept) {
    for (
      let at = element;
      at !== document.body && at.parentElement;
      at = at.parentElement
    ) {
      for (const sibling of at.parentElement.children) {
        if (sibling.hasAttribute("inert")) continue;
        if (kept.some((other) => sibling.contains(other))) continue;
        sibling.setAttribute("inert", "");
        fenced.push(sibling);
      }
    }
  }
}

function unfence() {
  for (const element of fenced) element.removeAttribute("inert");
  fenced = [];
}

// The sheet covers the page, so focus moves into it and can reach only the
// sheet and the header its button sits in. A topbar lies under the sheet, so
// there only the button stays.
function openSheet(toggle: HTMLElement) {
  opener = toggle;
  setOpen(true);
  const bar = toggle.closest(".ui-site-header, .ui-app-header") ?? toggle;
  const sheet =
    bar.querySelector(".ui-site-links") ??
    document.querySelector(".ui-app-sidebar");
  if (!sheet) return;
  fence(bar.contains(sheet) ? [bar] : [bar, sheet]);
  const start =
    sheet.querySelector<HTMLElement>('[aria-current="page"]') ??
    sheet.querySelector<HTMLElement>("a[href], button");
  start?.focus();
}

function setCollapsed(collapsed: boolean) {
  root().toggleAttribute(COLLAPSED, collapsed);
  for (const toggle of document.querySelectorAll("[data-nav-collapse]")) {
    toggle.setAttribute("aria-expanded", String(!collapsed));
  }
  try {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0");
  } catch {}
}

/** A pane a handle resizes. The handle sits on the pane's inner edge. */
type Edge = {
  handle: string;
  property: string;
  /** The custom properties that bound the width. */
  min: string;
  max: string;
  key: string;
  pane: (handle: Element) => Element | null;
  /** The pane's width with the pointer at `x`. */
  width: (pane: Element, x: number) => number;
  /** The arrow key that widens the pane. */
  grow: string;
};

const EDGES: Edge[] = [
  {
    handle: ".ui-app-panel-handle",
    property: "--panel-width",
    min: "--panel-min",
    max: "--panel-max",
    key: PANEL_KEY,
    pane: (handle) => handle.nextElementSibling,
    width: (pane, x) => pane.getBoundingClientRect().right - x,
    grow: "ArrowLeft",
  },
  {
    handle: ".ui-app-sidebar-handle",
    property: "--sidebar-width",
    min: "--sidebar-min",
    max: "--sidebar-max",
    key: SIDEBAR_KEY,
    pane: (handle) => handle.previousElementSibling,
    width: (pane, x) => x - pane.getBoundingClientRect().left,
    grow: "ArrowRight",
  },
];

/** The edge whose handle holds `target`, with that handle and its pane. */
function edgeAt(target: EventTarget | null) {
  if (!(target instanceof Element)) return;
  for (const edge of EDGES) {
    const handle = target.closest<HTMLElement>(edge.handle);
    const pane = handle && edge.pane(handle);
    if (handle && pane instanceof HTMLElement) return { edge, handle, pane };
  }
}

/** A length in px or rem, as the shell's width bounds are written. */
function pixels(length: string): number | undefined {
  const n = Number.parseFloat(length);
  if (length.endsWith("rem"))
    return n * Number.parseFloat(getComputedStyle(root()).fontSize);
  if (length.endsWith("px")) return n;
}

// A separator that takes focus must give its value, and the value needs its
// range: ARIA's default range is 0 to 100.
function describe(edge: Edge, handle: Element, pane: HTMLElement) {
  const style = getComputedStyle(pane);
  const min = pixels(style.getPropertyValue(edge.min).trim());
  const max = pixels(style.getPropertyValue(edge.max).trim());
  if (min === undefined || max === undefined) return;
  handle.setAttribute("aria-valuemin", String(Math.round(min)));
  handle.setAttribute("aria-valuemax", String(Math.round(max)));
  handle.setAttribute("aria-valuenow", String(pane.offsetWidth));
}

function describeAll() {
  for (const edge of EDGES) {
    for (const handle of document.querySelectorAll(edge.handle)) {
      const pane = edge.pane(handle);
      if (pane instanceof HTMLElement) describe(edge, handle, pane);
    }
  }
}

function resize(edge: Edge, handle: Element, pane: HTMLElement, px: number) {
  root().style.setProperty(edge.property, `${Math.round(px)}px`);
  describe(edge, handle, pane);
}

// CSS clamps the width, so the pane's rendered width is the one kept.
function saveWidth(edge: Edge, pane: HTMLElement) {
  root().style.setProperty(edge.property, `${pane.offsetWidth}px`);
  try {
    localStorage.setItem(edge.key, String(pane.offsetWidth));
  } catch {}
}

const foldable = () =>
  document.querySelector<HTMLElement>(".ui-app-panel[data-foldable]");
/** From here the panel sits beside the main column; under it, it covers it. */
const BESIDE = "(min-width: 64rem)";
const shown = (panel: HTMLElement) =>
  getComputedStyle(panel).display !== "none";

function describePanel() {
  const panel = foldable();
  if (!panel) return;
  const expanded = String(shown(panel));
  for (const toggle of document.querySelectorAll(
    "[data-panel-toggle]:not(.ui-app-panel *)",
  ))
    toggle.setAttribute("aria-expanded", expanded);
}

// A panel that covers the page takes focus and gives it back. Closing always
// moves focus out, since the button that closed it is gone.
function setPanel(panel: HTMLElement, open: boolean) {
  panel.setAttribute("data-open", String(open));
  describePanel();
  describeAll();
  if (!open) {
    document
      .querySelector<HTMLElement>("[data-panel-toggle]:not(.ui-app-panel *)")
      ?.focus();
  } else if (!matchMedia(BESIDE).matches) {
    panel.querySelector<HTMLElement>("[data-panel-toggle]")?.focus();
  }
}

// Closing a panel that covered the page says nothing about one beside it.
function onBeside() {
  foldable()?.removeAttribute("data-open");
  describePanel();
  describeAll();
}

function onClick(e: MouseEvent) {
  const target = e.target;
  if (!(target instanceof Element)) return;
  const panel = target.closest("[data-panel-toggle]") && foldable();
  if (panel) {
    setPanel(panel, !shown(panel));
    return;
  }
  const toggle = target.closest<HTMLElement>("[data-nav-toggle]");
  if (toggle) {
    if (root().hasAttribute(OPEN)) setOpen(false);
    else openSheet(toggle);
  } else if (target.closest("[data-nav-collapse]")) {
    setCollapsed(!root().hasAttribute(COLLAPSED));
  } else if (
    root().hasAttribute(OPEN) &&
    (target.classList.contains("ui-app") ||
      target.closest(".ui-app-sidebar a, .ui-site-links a"))
  ) {
    setOpen(false);
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape" && root().hasAttribute(OPEN)) {
    setOpen(false);
    opener?.focus();
    return;
  }
  const panel = foldable();
  if (
    e.key === "Escape" &&
    !e.defaultPrevented &&
    panel?.contains(document.activeElement) &&
    !matchMedia(BESIDE).matches
  ) {
    setPanel(panel, false);
    return;
  }
  const at = edgeAt(e.target);
  if (!at || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
  e.preventDefault();
  const { edge, handle, pane } = at;
  const step = e.key === edge.grow ? STEP : -STEP;
  resize(edge, handle, pane, pane.offsetWidth + step);
  saveWidth(edge, pane);
}

function onPointerdown(e: PointerEvent) {
  const at = edgeAt(e.target);
  if (!at || e.button !== 0) return;
  e.preventDefault();
  const { edge, handle, pane } = at;
  handle.setPointerCapture(e.pointerId);
  handle.setAttribute("data-dragging", "");
  const move = (m: PointerEvent) =>
    resize(edge, handle, pane, edge.width(pane, m.clientX));
  const up = () => {
    handle.removeEventListener("pointermove", move);
    handle.removeAttribute("data-dragging");
    saveWidth(edge, pane);
  };
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", up, { once: true });
  handle.addEventListener("pointercancel", up, { once: true });
}

// The sheet holds the page's scroll; widening past it would leave the page
// locked with no visible way to close it.
function onWide(e: MediaQueryListEvent) {
  if (e.matches) setOpen(false);
}

const HIDDEN = "data-header-hidden";
const HIDE_HEADER = '.ui-site-header[data-scroll~="hide"]';
/** Scroll smaller than this, in pixels, leaves the header as it is. */
const SCROLL_SLACK = 4;
let lastY = 0;
let frame = 0;

// The header stays while the menu is open, while it holds focus and over its
// own height at the top of the page.
function updateHeader() {
  frame = 0;
  const header = document.querySelector<HTMLElement>(HIDE_HEADER);
  const y = scrollY;
  if (!header || Math.abs(y - lastY) < SCROLL_SLACK) return;
  const stays =
    y <= header.offsetHeight ||
    root().hasAttribute(OPEN) ||
    header.contains(document.activeElement);
  root().toggleAttribute(HIDDEN, y > lastY && !stays);
  lastY = y;
}

function onScroll() {
  frame ||= requestAnimationFrame(updateHeader);
}

function onFocusin(e: FocusEvent) {
  if (e.target instanceof Element && e.target.closest(HIDE_HEADER))
    root().removeAttribute(HIDDEN);
}

let users = 0;
let hides = false;
let wide: MediaQueryList | undefined;
let beside: MediaQueryList | undefined;

/** Wires the shell and returns a function that unwires it. Each component
 * that renders a shell part may call it: the listeners are added once and
 * removed when the last caller unwires. */
export function startShell(): () => void {
  if (users++ === 0) {
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeydown);
    document.addEventListener("pointerdown", onPointerdown);
    wide = matchMedia("(min-width: 48rem)");
    wide.addEventListener("change", onWide);
    beside = matchMedia(BESIDE);
    beside.addEventListener("change", onBeside);
    addEventListener("pagehide", saveSidebarScroll);
  }
  if (!hides && document.querySelector(HIDE_HEADER)) {
    hides = true;
    lastY = scrollY;
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusin);
  }
  restoreSidebarScroll();
  describeAll();
  describePanel();
  setOpen(root().hasAttribute(OPEN));
  for (const toggle of document.querySelectorAll("[data-nav-collapse]")) {
    toggle.setAttribute(
      "aria-expanded",
      String(!root().hasAttribute(COLLAPSED)),
    );
  }
  let wired = true;
  return () => {
    if (!wired) return;
    wired = false;
    if (--users > 0) return;
    document.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKeydown);
    document.removeEventListener("pointerdown", onPointerdown);
    wide?.removeEventListener("change", onWide);
    beside?.removeEventListener("change", onBeside);
    removeEventListener("pagehide", saveSidebarScroll);
    unfence();
    opener = undefined;
    if (hides) {
      hides = false;
      removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusin);
      cancelAnimationFrame(frame);
      frame = 0;
      root().removeAttribute(HIDDEN);
    }
  };
}
