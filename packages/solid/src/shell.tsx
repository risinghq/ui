// Solid parts for the shells in the theme. Each part renders the markup
// shell.css and layout.css document and passes native attributes through, so
// a page composes the shell from parts and fills it with its own content.
// AppShell and SiteHeader wire the shell's behaviour while they are mounted.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/shell.css";
import { startShell } from "@risinghq/ui/theme/shell";
import type { JSX } from "@solidjs/web";
import { Show, omit, onSettled, type ParentProps, children } from "solid-js";

import { useWords } from "./words.tsx";

type Attrs<E> = JSX.HTMLAttributes<E>;

function MenuIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
        <path d="M2 4.5h12" />
        <path d="M2 8h12" />
        <path d="M2 11.5h12" />
      </g>
    </svg>
  );
}

function useShell() {
  onSettled(() => startShell());
}

export type AppShellProps = Attrs<HTMLDivElement> & {
  /** "viewport" fills the window and scrolls the main column on its own;
   * "page" sits below a page header and scrolls with the page. */
  frame?: "page" | "viewport";
};

/** The application frame: a Sidebar, a Main and an optional Panel. */
export function AppShell(props: AppShellProps) {
  useShell();
  const rest = omit(props, "frame", "class");
  return (
    <div
      {...rest}
      class={["ui-app", props.class]}
      data-frame={props.frame === "viewport" ? "viewport" : undefined}
    />
  );
}

/** The first element of a page: a link past the header to `<main id="main">`.
 * It shows only while it holds focus. Children replace its label. */
export function SkipLink(props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const words = useWords();
  const rest = omit(props, "class", "children");
  return (
    <a href="#main" {...rest} class={["ui-skip-link", props.class]}>
      {props.children ?? words.skipToContent}
    </a>
  );
}

/** The page-wide bar above an AppShell in the page frame. It leads with the
 * menu button that opens the sidebar on narrow screens. */
export function AppHeader(props: Attrs<HTMLElement>) {
  const rest = omit(props, "class", "children");
  return (
    <header {...rest} class={["ui-app-header", props.class]}>
      <MenuButton class="ui-app-menu" />
      {props.children}
    </header>
  );
}

export function Logo(props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const rest = omit(props, "class");
  return <a {...rest} class={["ui-app-logo", props.class]} />;
}

export type SidebarProps = Attrs<HTMLElement> & {
  /** Adds a handle on its edge that resizes it by drag or arrow keys. The
   * width is kept in localStorage; shellPrePaint restores it. */
  resizable?: boolean;
};

export function Sidebar(props: SidebarProps) {
  const words = useWords();
  const rest = omit(props, "class", "resizable");
  return (
    <>
      <nav
        aria-label={words.main}
        {...rest}
        class={["ui-app-sidebar", props.class]}
      />
      <Show when={props.resizable}>
        <div
          class="ui-app-sidebar-handle"
          role="separator"
          tabindex="0"
          aria-orientation="vertical"
          aria-label={words.resizeSidebar}
        />
      </Show>
    </>
  );
}

export type SidebarSectionProps = ParentProps<{ title?: string }>;

/** How many things wait behind a link. Nothing shows for none. The space
 * keeps the name and the number apart when they are read aloud. */
function NavCount(props: { count?: number }) {
  return (
    <Show when={(props.count ?? 0) > 0}>
      {" "}
      <span data-slot="nav-count">
        {(props.count ?? 0) > 99 ? "99+" : props.count}
      </span>
    </Show>
  );
}

/** A titled group of SidebarLinks. */
export function SidebarSection(props: SidebarSectionProps) {
  return (
    <section>
      <Show when={props.title}>{(title) => <h2>{title()}</h2>}</Show>
      <ul>{props.children}</ul>
    </section>
  );
}

export type SidebarLinkProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** Shown alone when the sidebar collapses to a rail. */
  icon?: JSX.Element;
  current?: boolean;
  /** How many things wait there, such as unread chats. */
  count?: number;
  /** Child SidebarLinks, drawn as a subtree under this link. */
  items?: JSX.Element;
};

export function SidebarLink(props: SidebarLinkProps) {
  const rest = omit(props, "icon", "current", "count", "items", "children");
  const label = children(() => props.children);
  const title = () => {
    const text = label();
    return typeof text === "string" ? text : undefined;
  };
  return (
    <li>
      <a
        aria-current={props.current ? "page" : undefined}
        title={title()}
        {...rest}
      >
        {props.icon}
        {label()}
        <NavCount count={props.count} />
      </a>
      <Show when={props.items}>{(items) => <ul>{items()}</ul>}</Show>
    </li>
  );
}

/** The phone's bottom tabs: three to five TabBarLinks, last inside AppShell.
 * They show under 48rem only. */
export function TabBar(props: Attrs<HTMLElement>) {
  const words = useWords();
  const rest = omit(props, "class");
  return (
    <nav
      aria-label={words.tabs}
      {...rest}
      class={["ui-app-tabbar", props.class]}
    />
  );
}

export type TabBarLinkProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement> & {
  icon: JSX.Element;
  current?: boolean;
  /** How many things wait there, such as unread chats. */
  count?: number;
};

export function TabBarLink(props: TabBarLinkProps) {
  const rest = omit(props, "icon", "current", "count", "children");
  return (
    <a aria-current={props.current ? "page" : undefined} {...rest}>
      {props.icon}
      {props.children}
      <NavCount count={props.count} />
    </a>
  );
}

/** Folds the sidebar to its rail and back, from 48rem. */
export function CollapseButton(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement>,
) {
  const words = useWords();
  return (
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      type="button"
      aria-label={words.collapseSidebar}
      {...props}
      data-nav-collapse
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
        <path d="M6 2.5v11" />
      </svg>
    </button>
  );
}

/** Opens the sidebar or the site links as a sheet, below 48rem. */
export function MenuButton(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const words = useWords();
  return (
    <button
      type="button"
      aria-expanded="false"
      aria-label={words.menu}
      {...props}
      data-nav-toggle
    >
      <MenuIcon />
    </button>
  );
}

export function Main(props: Attrs<HTMLElement>) {
  const rest = omit(props, "class");
  return <main id="main" {...rest} class={["ui-app-main", props.class]} />;
}

/** The bar pinned to the top of Main. It leads with the menu button, which
 * shows only while the sidebar is a sheet. */
export function Topbar(props: Attrs<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} class={["ui-app-topbar", props.class]}>
      <MenuButton class="ui-app-menu" />
      {props.children}
    </div>
  );
}

/** The side panel after Main, with the handle that resizes it. */
export type PanelProps = Attrs<HTMLElement> & {
  /** Shows a close button and closes on Escape. Under 64rem the panel covers
   * the main column, so render it only while it has something to show. */
  onClose?: () => void;
  /** Keeps the panel beside the main column from 64rem and folds it away under
   * that. A PanelButton opens and closes it at either width. */
  foldable?: boolean;
};

/** Opens and closes a foldable Panel. Name the panel's content in its text. */
export function PanelButton(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement>,
) {
  return (
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      type="button"
      {...props}
      data-panel-toggle
    />
  );
}

export function Panel(props: PanelProps) {
  const words = useWords();
  const rest = omit(props, "class", "children", "onClose", "foldable");
  onSettled(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) props.onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  return (
    <>
      <div
        class="ui-app-panel-handle"
        role="separator"
        tabindex="0"
        aria-orientation="vertical"
        aria-label={words.resizePanel}
      />
      <aside
        aria-label={words.details}
        {...rest}
        class={["ui-app-panel", props.class]}
        data-foldable={props.foldable ? "" : undefined}
      >
        <Show when={props.onClose || props.foldable}>
          <button
            type="button"
            class="ui-app-panel-close"
            data-slot="button"
            data-variant="ghost"
            data-size="sm"
            data-panel-toggle={props.foldable ? "" : undefined}
            aria-label={words.closePanel}
            onClick={() => props.onClose?.()}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </Show>
        {props.children}
      </aside>
    </>
  );
}

/** The marketing frame: a SiteHeader, a <main> that fills the window, and a
 * SiteFooter. Set data-context="site" on <html> beside it. */
export function Site(props: Attrs<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={["ui-site", props.class]} />;
}

export function SiteLogo(props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const rest = omit(props, "class");
  return <a {...rest} class={["ui-site-logo", props.class]} />;
}

export type SiteHeaderProps = Attrs<HTMLElement> & {
  logo: JSX.Element;
  /** The page links: `<li><a>` items. They fold behind the menu button
   * below 48rem. An `<li>` may hold an `<h2>` and a `<ul>` of its own. */
  links?: JSX.Element;
  /** A NavigationMenu for wide screens. The links then show only folded. */
  menu?: JSX.Element;
  actions?: JSX.Element;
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
export function SiteHeader(props: SiteHeaderProps) {
  useShell();
  const rest = omit(
    props,
    "class",
    "logo",
    "links",
    "menu",
    "actions",
    "scroll",
    "drawer",
    "position",
    "align",
  );
  const links = children(() => props.links);
  return (
    <header
      {...rest}
      class={["ui-site-header", props.class]}
      data-scroll={props.scroll}
      data-drawer={props.drawer}
      data-position={props.position}
      data-align={props.align}
    >
      {props.logo}
      <Show when={props.menu}>
        {(menu) => <div class="ui-site-nav">{menu()}</div>}
      </Show>
      <Show when={links()}>
        <ul class="ui-site-links">{links()}</ul>
      </Show>
      <Show when={props.actions}>
        {(actions) => <div class="ui-site-actions">{actions()}</div>}
      </Show>
      <Show when={links()}>
        <MenuButton class="ui-site-menu" />
      </Show>
    </header>
  );
}

export type SiteFooterProps = Attrs<HTMLElement> & {
  /** The first column: a logo and a line of copy. */
  brand?: JSX.Element;
  /** The last row: copyright, legal links. */
  bottom?: JSX.Element;
};

/** The marketing footer. Its children are FooterSections. */
export function SiteFooter(props: SiteFooterProps) {
  const rest = omit(props, "class", "brand", "bottom", "children");
  return (
    <footer {...rest} class={["ui-site-footer", props.class]}>
      <div class="ui-footer-columns">
        <Show when={props.brand}>{(brand) => <div>{brand()}</div>}</Show>
        {props.children}
      </div>
      <Show when={props.bottom}>
        {(bottom) => <div class="ui-footer-bottom">{bottom()}</div>}
      </Show>
    </footer>
  );
}

export function FooterSection(props: SidebarSectionProps) {
  return (
    <section>
      <h2>{props.title}</h2>
      <ul>{props.children}</ul>
    </section>
  );
}
