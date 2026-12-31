// Vue parts for the shells in the theme. Each part renders the markup
// shell.css and layout.css document and passes native attributes through, so
// a page composes the shell from parts and fills it with its own content.
// AppShell and SiteHeader wire the shell's behaviour while they are mounted.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/shell.css";
import { startShell } from "@risinghq/ui/theme/shell";
import {
  h,
  onBeforeUnmount,
  onMounted,
  Text,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type VNode,
} from "vue";

import { component, stateful, type Attrs, type Child } from "./component.ts";
import { useWords } from "./words.ts";

type AnchorAttrs = AnchorHTMLAttributes & Attrs;

const menuIcon = () =>
  h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, [
    // One path per bar, so the theme can move each when the menu opens.
    h(
      "g",
      {
        stroke: "currentColor",
        "stroke-width": "1.5",
        "stroke-linecap": "round",
      },
      ["M2 4.5h12", "M2 8h12", "M2 11.5h12"].map((d) => h("path", { d })),
    ),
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
const classed = <P extends Attrs = Attrs>(
  tag: string,
  cls: string,
  defaults: Attrs = {},
) =>
  component<P>(({ class: extra, ...rest }, { slots }) =>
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
          class: ["ui-app", extra],
          "data-frame": frame === "viewport" ? "viewport" : undefined,
        },
        slots.default?.(),
      );
    };
  },
);

/** The first element of a page: a link past the header to `<main id="main">`.
 * It shows only while it holds focus. The default slot replaces its
 * label. */
export const SkipLink = component<AnchorAttrs>(
  ({ class: extra, ...rest }, { slots }) =>
    h("a", { href: "#main", ...rest, class: ["ui-skip-link", extra] }, [
      slots.default?.() ?? useWords().skipToContent,
    ]),
);

/** Opens the sidebar or the site links as a sheet, below 48rem. */
export const MenuButton = component<Attrs>((props) =>
  h(
    "button",
    {
      type: "button",
      "aria-expanded": "false",
      "aria-label": useWords().menu,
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
    h("header", { ...rest, class: ["ui-app-header", extra] }, [
      h(MenuButton, { class: "ui-app-menu" }),
      slots.default?.(),
    ]),
);

export const Logo = classed<AnchorAttrs>("a", "ui-app-logo");

/** The bar on a column's edge that shell.ts drags to resize it. */
const resizeHandle = (cls: string, label: string) =>
  h("div", {
    class: cls,
    role: "separator",
    tabindex: 0,
    "aria-orientation": "vertical",
    "aria-label": label,
  });

export type SidebarProps = Attrs & {
  /** Adds a handle on its edge that resizes it by drag or arrow keys. The
   * width is kept in localStorage; shellPrePaint restores it. */
  resizable?: boolean;
};

export const Sidebar = component<SidebarProps>(
  ({ class: extra, resizable, ...rest }, { slots }) => [
    h(
      "nav",
      {
        "aria-label": useWords().main,
        ...rest,
        class: ["ui-app-sidebar", extra],
      },
      slots.default?.(),
    ),
    resizable
      ? resizeHandle("ui-app-sidebar-handle", useWords().resizeSidebar)
      : null,
  ],
  ["resizable"],
);

export type SidebarSectionProps = { title?: string };

/** How many things wait behind a link. Nothing shows for none. The space
 * keeps the name and the number apart when they are read aloud. */
const navCount = (count = 0) =>
  count > 0
    ? [" ", h("span", { "data-slot": "nav-count" }, count > 99 ? "99+" : count)]
    : null;

/** A titled group of SidebarLinks. */
export const SidebarSection = component<SidebarSectionProps>(
  ({ title }, { slots }) =>
    h("section", [title ? h("h2", title) : null, h("ul", slots.default?.())]),
);

export type SidebarLinkProps = AnchorAttrs & {
  /** Shown alone when the sidebar collapses to a rail. */
  icon?: Child;
  current?: boolean;
  /** How many things wait there, such as unread chats. */
  count?: number;
  /** Child SidebarLinks, drawn as a subtree under this link. */
  items?: Child;
};

/** The slot's text when it is plain text, for the rail's tooltip. */
const textOf = (nodes: VNode[] = []) => {
  const [first, ...rest] = nodes;
  return first?.type === Text && !rest.length
    ? String(first.children)
    : undefined;
};

export const SidebarLink = component<SidebarLinkProps>(
  ({ icon, current, count, items, ...rest }, { slots }) => {
    const label = slots.default?.();
    return h("li", [
      h(
        "a",
        {
          "aria-current": current ? "page" : undefined,
          title: textOf(label),
          ...rest,
        },
        [icon, label, navCount(count)],
      ),
      items ? h("ul", [items]) : null,
    ]);
  },
  ["current"],
);

/** The phone's bottom tabs: three to five TabBarLinks, last inside AppShell.
 * They show under 48rem only. */
export const TabBar = component<Attrs>(({ class: extra, ...rest }, { slots }) =>
  h(
    "nav",
    {
      "aria-label": useWords().tabs,
      ...rest,
      class: ["ui-app-tabbar", extra],
    },
    slots.default?.(),
  ),
);

export type TabBarLinkProps = AnchorAttrs & {
  icon: Child;
  current?: boolean;
  /** How many things wait there, such as unread chats. */
  count?: number;
};

export const TabBarLink = component<TabBarLinkProps>(
  ({ icon, current, count, ...rest }, { slots }) =>
    h("a", { "aria-current": current ? "page" : undefined, ...rest }, [
      icon,
      slots.default?.(),
      navCount(count),
    ]),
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
      "aria-label": useWords().collapseSidebar,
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

export const Main = classed("main", "ui-app-main", { id: "main" });

/** The bar pinned to the top of Main. It leads with the menu button, which
 * shows only while the sidebar is a sheet. */
export const Topbar = component<Attrs>(({ class: extra, ...rest }, { slots }) =>
  h("div", { ...rest, class: ["ui-app-topbar", extra] }, [
    h(MenuButton, { class: "ui-app-menu" }),
    slots.default?.(),
  ]),
);

/** The side panel after Main, with the handle that resizes it. */
export type PanelProps = Attrs & {
  /** Shows a close button and closes on Escape. Under 64rem the panel covers
   * the main column, so render it only while it has something to show. */
  onClose?: () => void;
  /** Keeps the panel beside the main column from 64rem and folds it away under
   * that. A PanelButton opens and closes it at either width. */
  foldable?: boolean;
};

/** Opens and closes a foldable Panel. Name the panel's content in its text. */
export const PanelButton = component<ButtonHTMLAttributes>((props, { slots }) =>
  h(
    "button",
    { ...ghost, ...props, "data-panel-toggle": "" },
    slots.default?.(),
  ),
);

export const Panel = stateful<PanelProps>(
  "Panel",
  (props, { slots }) => {
    const words = useWords();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) props().onClose?.();
    };
    onMounted(() => document.addEventListener("keydown", onKey));
    onBeforeUnmount(() => document.removeEventListener("keydown", onKey));
    return () => {
      const { class: extra, onClose, foldable, ...rest } = props();
      return [
        resizeHandle("ui-app-panel-handle", useWords().resizePanel),
        h(
          "aside",
          {
            "aria-label": words.details,
            ...rest,
            class: ["ui-app-panel", extra],
            "data-foldable": foldable ? "" : undefined,
          },
          [
            onClose || foldable
              ? h(
                  "button",
                  {
                    ...ghost,
                    class: "ui-app-panel-close",
                    "data-panel-toggle": foldable ? "" : undefined,
                    "aria-label": words.closePanel,
                    onClick: () => onClose?.(),
                  },
                  [h("svg", stroked, [h("path", { d: "M4 4l8 8M12 4l-8 8" })])],
                )
              : null,
            slots.default?.(),
          ],
        ),
      ];
    };
  },
  ["foldable"],
);

/** The marketing frame: a SiteHeader, a <main> that fills the window, and a
 * SiteFooter. Set data-context="site" on <html> beside it. */
export const Site = classed("div", "ui-site");

export const SiteLogo = classed<AnchorAttrs>("a", "ui-site-logo");

export type SiteHeaderProps = Attrs & {
  logo: Child;
  /** The page links: `<li><a>` items. They fold behind the menu button
   * below 48rem. An `<li>` may hold an `<h2>` and a `<ul>` of its own. */
  links?: Child;
  /** A navigation menu for wide screens. The links then show only folded. */
  menu?: Child;
  actions?: Child;
  /** "lift" starts the header flat and fills it in over the first scroll;
   * "hide" slides it away on scroll down and back on scroll up. */
  scroll?: "lift" | "hide" | "lift hide";
  /** "stagger" slides the folded links in one after another. */
  drawer?: "stagger";
  /** "static" lets the header scroll away with the page. */
  position?: "static";
  /** "end" sets the links at the end of the bar, before the actions. */
  align?: "end";
};

/** The marketing header, first inside Site. */
export const SiteHeader = stateful<SiteHeaderProps>("SiteHeader", (props) => {
  useShell();
  return () => {
    const {
      class: extra,
      logo,
      links,
      menu,
      actions,
      scroll,
      drawer,
      position,
      align,
      ...rest
    } = props();
    return h(
      "header",
      {
        ...rest,
        class: ["ui-site-header", extra],
        "data-scroll": scroll,
        "data-drawer": drawer,
        "data-position": position,
        "data-align": align,
      },
      [
        logo,
        menu ? h("div", { class: "ui-site-nav" }, [menu]) : null,
        links ? h("ul", { class: "ui-site-links" }, [links]) : null,
        actions ? h("div", { class: "ui-site-actions" }, [actions]) : null,
        links ? h(MenuButton, { class: "ui-site-menu" }) : null,
      ],
    );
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
    h("footer", { ...rest, class: ["ui-site-footer", extra] }, [
      h("div", { class: "ui-footer-columns" }, [
        brand ? h("div", [brand]) : null,
        slots.default?.(),
      ]),
      bottom ? h("div", { class: "ui-footer-bottom" }, [bottom]) : null,
    ]),
);

export const FooterSection = component<SidebarSectionProps>(
  ({ title }, { slots }) =>
    h("section", [h("h2", title), h("ul", slots.default?.())]),
);
