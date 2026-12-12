// Behaviour for the shells in shell.css and layout.css: the menu button,
// the sidebar collapse and the panel resize. Every listener sits on the
// document, so markup a framework renders after the call works too, and all
// state is an attribute or a custom property on <html>.

const OPEN = "data-nav-open";
const COLLAPSED = "data-nav-collapsed";
const COLLAPSED_KEY = "nav-collapsed";
const PANEL_KEY = "panel-width";
const STEP = 16;

/** Restores the saved collapse and panel width. Inline it in a blocking
 * script in <head>, so the shell paints at its saved size instead of
 * shifting once a module script runs. */
export const shellPrePaint = `try{var r=document.documentElement;if(localStorage.getItem("${COLLAPSED_KEY}")==="1")r.setAttribute("${COLLAPSED}","");var w=Number(localStorage.getItem("${PANEL_KEY}"));if(w>0)r.style.setProperty("--panel-width",w+"px")}catch(e){}`;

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

let users = 0;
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
  }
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
  };
}
