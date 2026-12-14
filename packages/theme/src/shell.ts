// Behaviour for the shells in shell.css and layout.css: the menu button,
// the sidebar collapse, the panel resize and a site header that hides on
// scroll. Every listener sits on the
// document, so markup a framework renders after the call works too, and all
// state is an attribute or a custom property on <html>.

const OPEN = "data-nav-open";
const COLLAPSED = "data-nav-collapsed";
const COLLAPSED_KEY = "nav-collapsed";
const PANEL_KEY = "panel-width";
const STEP = 16;

// Each page of a multi-page site renders a new sidebar at the top of its
// scroll. These two keep its position across the load: one saves it when the
// page hides, the other puts it back before the first frame and then brings
// the current link into view if the saved position hides it. Both are
// self-contained, because sidebarPrePaint inlines their source. A framed
// document, such as an embedded example, shares the page's sessionStorage, so
// it neither saves nor reads the position.
function saveSidebarScroll() {
  const sidebar = document.querySelector(".app-sidebar");
  if (!sidebar || self !== top) return;
  try {
    sessionStorage.setItem("nav-scroll", String(sidebar.scrollTop));
  } catch {}
}

function restoreSidebarScroll() {
  const sidebar = document.querySelector<HTMLElement>(".app-sidebar");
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

/** Restores the saved collapse, panel width and sidebar scroll. Inline it in
 * a blocking script in <head>, so the shell paints at its saved size instead
 * of shifting once a module script runs. */
export const shellPrePaint = `try{var r=document.documentElement;if(localStorage.getItem("${COLLAPSED_KEY}")==="1")r.setAttribute("${COLLAPSED}","");var w=Number(localStorage.getItem("${PANEL_KEY}"));if(w>0)r.style.setProperty("--panel-width",w+"px")}catch(e){}${sidebarPrePaint}`;

const root = () => document.documentElement;

function setOpen(open: boolean) {
  root().toggleAttribute(OPEN, open);
  for (const toggle of document.querySelectorAll("[data-nav-toggle]")) {
    toggle.setAttribute("aria-expanded", String(open));
  }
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

function setPanelWidth(handle: Element, px: number) {
  const panel = handle.nextElementSibling;
  root().style.setProperty("--panel-width", `${Math.round(px)}px`);
  if (panel instanceof HTMLElement) {
    handle.setAttribute("aria-valuenow", String(panel.offsetWidth));
  }
}

function savePanelWidth(handle: Element) {
  const panel = handle.nextElementSibling;
  if (!(panel instanceof HTMLElement)) return;
  root().style.setProperty("--panel-width", `${panel.offsetWidth}px`);
  try {
    localStorage.setItem(PANEL_KEY, String(panel.offsetWidth));
  } catch {}
}

function onClick(e: MouseEvent) {
  const target = e.target;
  if (!(target instanceof Element)) return;
  if (target.closest("[data-nav-toggle]")) {
    setOpen(!root().hasAttribute(OPEN));
  } else if (target.closest("[data-nav-collapse]")) {
    setCollapsed(!root().hasAttribute(COLLAPSED));
  } else if (
    root().hasAttribute(OPEN) &&
    (target.classList.contains("app") ||
      target.closest(".app-sidebar a, .site-links a"))
  ) {
    setOpen(false);
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape" && root().hasAttribute(OPEN)) {
    setOpen(false);
    document.querySelector<HTMLElement>("[data-nav-toggle]")?.focus();
    return;
  }
  const handle =
    e.target instanceof Element ? e.target.closest(".app-panel-handle") : null;
  const panel = handle?.nextElementSibling;
  if (!handle || !(panel instanceof HTMLElement)) return;
  const grow = { ArrowLeft: STEP, ArrowRight: -STEP }[e.key];
  if (grow === undefined) return;
  e.preventDefault();
  setPanelWidth(handle, panel.offsetWidth + grow);
  savePanelWidth(handle);
}

function onPointerdown(e: PointerEvent) {
  const handle =
    e.target instanceof HTMLElement && e.target.closest(".app-panel-handle");
  if (!(handle instanceof HTMLElement) || e.button !== 0) return;
  e.preventDefault();
  const end = handle.parentElement?.getBoundingClientRect().right ?? innerWidth;
  handle.setPointerCapture(e.pointerId);
  handle.setAttribute("data-dragging", "");
  const move = (m: PointerEvent) => setPanelWidth(handle, end - m.clientX);
  const up = () => {
    handle.removeEventListener("pointermove", move);
    handle.removeAttribute("data-dragging");
    savePanelWidth(handle);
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
const HIDE_HEADER = '.site-header[data-scroll~="hide"]';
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
    addEventListener("pagehide", saveSidebarScroll);
  }
  if (!hides && document.querySelector(HIDE_HEADER)) {
    hides = true;
    lastY = scrollY;
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusin);
  }
  restoreSidebarScroll();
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
    removeEventListener("pagehide", saveSidebarScroll);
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
