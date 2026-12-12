// Vue parts for the shells in the theme. Each part renders the markup
// shell.css and layout.css document and passes native attributes through, so
// a page composes the shell from parts and fills it with its own content.
// AppShell and SiteHeader wire the shell's behaviour while they are mounted.

import { startShell } from "@risinghq/ui/theme/shell";
import { h, onBeforeUnmount, onMounted, Text, type VNode } from "vue";

import { component, stateful, type Attrs, type Child } from "./component.ts";

const menuIcon = () =>
  h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, [
    h("path", {
      d: "M2 4.5h12M2 8h12M2 11.5h12",
      stroke: "currentColor",
      "stroke-width": "1.5",
      "stroke-linecap": "round",
    }),
  ]);

/** Runs the shell's behaviour while the calling component is mounted. */
function useShell() {
  let stop: (() => void) | undefined;
  onMounted(() => {
    stop = startShell();
  });
  onBeforeUnmount(() => stop?.());
}

/** An element with a shell class and its default slot. */
const classed = (tag: string, cls: string, defaults: Attrs = {}) =>
  component<Attrs>(({ class: extra, ...rest }, { slots }) =>
    h(tag, { ...defaults, ...rest, class: [cls, extra] }, slots.default?.()),
  );

export type AppShellProps = Attrs & {
  /** "viewport" fills the window and scrolls the main column on its own;
   * "page" sits below a page header and scrolls with the page. */
  frame?: "page" | "viewport";
};

/** The application frame: a Sidebar, a Main and an optional Panel. */
export const AppShell = stateful<AppShellProps>(
  "AppShell",
  (props, { slots }) => {
    useShell();
    return () => {
      const { frame, class: extra, ...rest } = props();
      return h(
        "div",
        {
          ...rest,
          class: ["app", extra],
          "data-frame": frame === "viewport" ? "viewport" : undefined,
        },
        slots.default?.(),
      );
    };
  },
);

/** Opens the sidebar or the site links as a sheet, below 48rem. */
export const MenuButton = component<Attrs>((props) =>
  h(
    "button",
    {
      type: "button",
      "aria-expanded": "false",
      "aria-label": "Menu",
      ...props,
      "data-nav-toggle": "",
    },
    [menuIcon()],
  ),
);

/** The page-wide bar above an AppShell in the page frame. It leads with the
 * menu button that opens the sidebar on narrow screens. */
export const AppHeader = component<Attrs>(
  ({ class: extra, ...rest }, { slots }) =>
    h("header", { ...rest, class: ["app-header", extra] }, [
      h(MenuButton, { class: "app-menu" }),
      slots.default?.(),
    ]),
);

export const Logo = classed("a", "app-logo");

export const Sidebar = classed("nav", "app-sidebar", { "aria-label": "Main" });

export type SidebarSectionProps = { title?: string };

/** A titled group of SidebarLinks. */
export const SidebarSection = component<SidebarSectionProps>(
  ({ title }, { slots }) =>
    h("section", [title ? h("h2", title) : null, h("ul", slots.default?.())]),
);

export type SidebarLinkProps = Attrs & {
  /** Shown alone when the sidebar collapses to a rail. */
  icon?: Child;
  current?: boolean;
};

/** The slot's text when it is plain text, for the rail's tooltip. */
const textOf = (nodes?: VNode[]) =>
  nodes?.length === 1 && nodes[0].type === Text
    ? String(nodes[0].children)
    : undefined;

export const SidebarLink = component<SidebarLinkProps>(
  ({ icon, current, ...rest }, { slots }) => {
    const label = slots.default?.();
    return h("li", [
      h(
        "a",
        {
          "aria-current": current ? "page" : undefined,
          title: textOf(label),
          ...rest,
        },
        [icon, label],
      ),
    ]);
  },
  ["current"],
);

const ghost = {
  "data-slot": "button",
  "data-variant": "ghost",
  "data-size": "sm",
  type: "button",
};

const stroked = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "1.5",
  "aria-hidden": "true",
};

/** Folds the sidebar to its rail and back, from 48rem. */
export const CollapseButton = component<Attrs>((props) =>
  h(
    "button",
    {
      ...ghost,
      "aria-label": "Collapse sidebar",
      ...props,
      "data-nav-collapse": "",
    },
    [
      h("svg", stroked, [
        h("rect", { x: "1.5", y: "2.5", width: "13", height: "11", rx: "1.5" }),
        h("path", { d: "M6 2.5v11" }),
      ]),
    ],
  ),
);

export const Main = classed("main", "app-main");

/** The bar pinned to the top of Main. It leads with the menu button, which
 * shows only while the sidebar is a sheet. */
export const Topbar = component<Attrs>(({ class: extra, ...rest }, { slots }) =>
  h("div", { ...rest, class: ["app-topbar", extra] }, [
    h(MenuButton, { class: "app-menu" }),
    slots.default?.(),
  ]),
);

/** The side panel after Main, with the handle that resizes it. */
export type PanelProps = Attrs & {
  /** Shows a close button and closes on Escape. Under 64rem the panel covers
   * the main column, so render it only while it has something to show. */
  onClose?: () => void;
};

export const Panel = stateful<PanelProps>("Panel", (props, { slots }) => {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && !e.defaultPrevented) props().onClose?.();
  };
  onMounted(() => document.addEventListener("keydown", onKey));
  onBeforeUnmount(() => document.removeEventListener("keydown", onKey));
  return () => {
    const { class: extra, onClose, ...rest } = props();
    return [
      h("div", {
        class: "app-panel-handle",
        role: "separator",
        tabindex: 0,
        "aria-orientation": "vertical",
        "aria-label": "Resize panel",
      }),
      h(
        "aside",
        { "aria-label": "Details", ...rest, class: ["app-panel", extra] },
        [
          onClose
            ? h(
                "button",
                {
                  ...ghost,
                  class: "app-panel-close",
                  "aria-label": "Close panel",
                  onClick: () => onClose(),
                },
                [h("svg", stroked, [h("path", { d: "M4 4l8 8M12 4l-8 8" })])],
              )
            : null,
          slots.default?.(),
        ],
      ),
    ];
  };
});

/** The marketing frame: a SiteHeader, a <main> that fills the window, and a
 * SiteFooter. Set data-context="site" on <html> beside it. */
export const Site = classed("div", "site");

export const SiteLogo = classed("a", "site-logo");

export type SiteHeaderProps = Attrs & {
  logo: Child;
  /** The page links: `<li><a>` items. They fold behind the menu button
   * below 48rem. */
  links?: Child;
  actions?: Child;
};

/** The marketing header, first inside Site. */
export const SiteHeader = stateful<SiteHeaderProps>("SiteHeader", (props) => {
  useShell();
  return () => {
    const { class: extra, logo, links, actions, ...rest } = props();
    return h("header", { ...rest, class: ["site-header", extra] }, [
      logo,
      links ? h("ul", { class: "site-links" }, [links]) : null,
      actions ? h("div", { class: "site-actions" }, [actions]) : null,
      links ? h(MenuButton, { class: "site-menu" }) : null,
    ]);
  };
});

export type SiteFooterProps = Attrs & {
  /** The first column: a logo and a line of copy. */
  brand?: Child;
  /** The last row: copyright, legal links. */
  bottom?: Child;
};

/** The marketing footer. Its default slot holds FooterSections. */
export const SiteFooter = component<SiteFooterProps>(
  ({ class: extra, brand, bottom, ...rest }, { slots }) =>
    h("footer", { ...rest, class: ["site-footer", extra] }, [
      h("div", { class: "footer-columns" }, [
        brand ? h("div", [brand]) : null,
        slots.default?.(),
      ]),
      bottom ? h("div", { class: "footer-bottom" }, [bottom]) : null,
    ]),
);

export const FooterSection = component<SidebarSectionProps>(
  ({ title }, { slots }) =>
    h("section", [h("h2", title), h("ul", slots.default?.())]),
);
