// React parts for the shells in the theme. Each part renders the markup
// shell.css and layout.css document and passes native attributes through, so
// a page composes the shell from parts and fills it with its own content.
// AppShell and SiteHeader wire the shell's behaviour while they are mounted.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/shell.css";
import { startShell } from "@risinghq/ui/theme/shell";
import {
  useEffect,
  useEffectEvent,
  type ComponentProps,
  type ReactNode,
} from "react";

import { cx } from "./cx.ts";
import { useWords } from "./words.tsx";

function MenuIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M2 4.5h12" />
        <path d="M2 8h12" />
        <path d="M2 11.5h12" />
      </g>
    </svg>
  );
}

const useShell = () => useEffect(() => startShell(), []);

export type AppShellProps = ComponentProps<"div"> & {
  /** "viewport" fills the window and scrolls the main column on its own;
   * "page" sits below a page header and scrolls with the page. */
  frame?: "page" | "viewport";
};

/** The application frame: a Sidebar, a Main and an optional Panel. */
export function AppShell({ frame, className, ...rest }: AppShellProps) {
  useShell();
  return (
    <div
      {...rest}
      className={cx("ui-app", className)}
      data-frame={frame === "viewport" ? "viewport" : undefined}
    />
  );
}

/** The first element of a page: a link past the header to `<main id="main">`.
 * It shows only while it holds focus. Children replace its label. */
export function SkipLink(props: ComponentProps<"a">) {
  const words = useWords();
  const { className, children = words.skipToContent, ...rest } = props;
  return (
    <a href="#main" {...rest} className={cx("ui-skip-link", className)}>
      {children}
    </a>
  );
}

/** The page-wide bar above an AppShell in the page frame. It leads with the
 * menu button that opens the sidebar on narrow screens. */
export function AppHeader({
  className,
  children,
  ...rest
}: ComponentProps<"header">) {
  return (
    <header {...rest} className={cx("ui-app-header", className)}>
      <MenuButton className="ui-app-menu" />
      {children}
    </header>
  );
}

export function Logo({ className, ...rest }: ComponentProps<"a">) {
  return <a {...rest} className={cx("ui-app-logo", className)} />;
}

export type SidebarProps = ComponentProps<"nav"> & {
  /** Adds a handle on its edge that resizes it by drag or arrow keys. The
   * width is kept in localStorage; shellPrePaint restores it. */
  resizable?: boolean;
};

export function Sidebar({ className, resizable, ...rest }: SidebarProps) {
  const words = useWords();
  return (
    <>
      <nav
        aria-label={words.main}
        {...rest}
        className={cx("ui-app-sidebar", className)}
      />
      {resizable ? (
        <div
          className="ui-app-sidebar-handle"
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label={words.resizeSidebar}
        />
      ) : null}
    </>
  );
}

export type SidebarSectionProps = { title?: string; children?: ReactNode };

/** How many things wait behind a link. Nothing shows for none. The space
 * keeps the name and the number apart when they are read aloud. */
function NavCount({ count = 0 }: { count?: number }) {
  if (count <= 0) return null;
  return (
    <>
      {" "}
      <span data-slot="nav-count">{count > 99 ? "99+" : count}</span>
    </>
  );
}

/** A titled group of SidebarLinks. */
export function SidebarSection({ title, children }: SidebarSectionProps) {
  return (
    <section>
      {title ? <h2>{title}</h2> : null}
      <ul>{children}</ul>
    </section>
  );
}

export type SidebarLinkProps = ComponentProps<"a"> & {
  /** Shown alone when the sidebar collapses to a rail. */
  icon?: ReactNode;
  current?: boolean;
  /** How many things wait there, such as unread chats. */
  count?: number;
  /** Child SidebarLinks, drawn as a subtree under this link. */
  items?: ReactNode;
};

export function SidebarLink({
  icon,
  current,
  count,
  items,
  children,
  ...rest
}: SidebarLinkProps) {
  return (
    <li>
      <a
        aria-current={current ? "page" : undefined}
        title={typeof children === "string" ? children : undefined}
        {...rest}
      >
        {icon}
        {children}
        <NavCount count={count} />
      </a>
      {items ? <ul>{items}</ul> : null}
    </li>
  );
}

/** The phone's bottom tabs: three to five TabBarLinks, last inside AppShell.
 * They show under 48rem only. */
export function TabBar({ className, ...rest }: ComponentProps<"nav">) {
  const words = useWords();
  return (
    <nav
      aria-label={words.tabs}
      {...rest}
      className={cx("ui-app-tabbar", className)}
    />
  );
}

export type TabBarLinkProps = ComponentProps<"a"> & {
  icon: ReactNode;
  current?: boolean;
  /** How many things wait there, such as unread chats. */
  count?: number;
};

export function TabBarLink({
  icon,
  current,
  count,
  children,
  ...rest
}: TabBarLinkProps) {
  return (
    <a aria-current={current ? "page" : undefined} {...rest}>
      {icon}
      {children}
      <NavCount count={count} />
    </a>
  );
}

/** Folds the sidebar to its rail and back, from 48rem. */
export function CollapseButton(props: ComponentProps<"button">) {
  const words = useWords();
  return (
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      type="button"
      aria-label={words.collapseSidebar}
      {...props}
      data-nav-collapse=""
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
        <path d="M6 2.5v11" />
      </svg>
    </button>
  );
}

/** Opens the sidebar or the site links as a sheet, below 48rem. */
export function MenuButton(props: ComponentProps<"button">) {
  const words = useWords();
  return (
    <button
      type="button"
      aria-expanded="false"
      aria-label={words.menu}
      {...props}
      data-nav-toggle=""
    >
      <MenuIcon />
    </button>
  );
}

export function Main({ className, ...rest }: ComponentProps<"main">) {
  return <main id="main" {...rest} className={cx("ui-app-main", className)} />;
}

/** The bar pinned to the top of Main. It leads with the menu button, which
 * shows only while the sidebar is a sheet. */
export function Topbar({
  className,
  children,
  ...rest
}: ComponentProps<"div">) {
  return (
    <div {...rest} className={cx("ui-app-topbar", className)}>
      <MenuButton className="ui-app-menu" />
      {children}
    </div>
  );
}

/** The side panel after Main, with the handle that resizes it. */
export type PanelProps = ComponentProps<"aside"> & {
  /** Shows a close button and closes on Escape. Under 64rem the panel covers
   * the main column, so render it only while it has something to show. */
  onClose?: () => void;
  /** Keeps the panel beside the main column from 64rem and folds it away under
   * that. A PanelButton opens and closes it at either width. */
  foldable?: boolean;
};

/** Opens and closes a foldable Panel. Name the panel's content in its text. */
export function PanelButton(props: ComponentProps<"button">) {
  return (
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      type="button"
      {...props}
      data-panel-toggle=""
    />
  );
}

export function Panel({
  className,
  children,
  onClose,
  foldable,
  ...rest
}: PanelProps) {
  const words = useWords();
  const close = useEffectEvent(() => onClose?.());
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <div
        className="ui-app-panel-handle"
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label={words.resizePanel}
      />
      <aside
        aria-label={words.details}
        {...rest}
        className={cx("ui-app-panel", className)}
        data-foldable={foldable ? "" : undefined}
      >
        {onClose || foldable ? (
          <button
            type="button"
            className="ui-app-panel-close"
            data-slot="button"
            data-variant="ghost"
            data-size="sm"
            data-panel-toggle={foldable ? "" : undefined}
            aria-label={words.closePanel}
            onClick={() => onClose?.()}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        ) : null}
        {children}
      </aside>
    </>
  );
}

/** The marketing frame: a SiteHeader, a <main> that fills the window, and a
 * SiteFooter. Set data-context="site" on <html> beside it. */
export function Site({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-site", className)} />;
}

export function SiteLogo({ className, ...rest }: ComponentProps<"a">) {
  return <a {...rest} className={cx("ui-site-logo", className)} />;
}

export type SiteHeaderProps = ComponentProps<"header"> & {
  logo: ReactNode;
  /** The page links: `<li><a>` items. They fold behind the menu button
   * below 48rem. An `<li>` may hold an `<h2>` and a `<ul>` of its own. */
  links?: ReactNode;
  /** A NavigationMenu for wide screens. The links then show only folded. */
  menu?: ReactNode;
  actions?: ReactNode;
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
export function SiteHeader({
  className,
  logo,
  links,
  menu,
  actions,
  scroll,
  drawer,
  position,
  align,
  ...rest
}: SiteHeaderProps) {
  useShell();
  return (
    <header
      {...rest}
      className={cx("ui-site-header", className)}
      data-scroll={scroll}
      data-drawer={drawer}
      data-position={position}
      data-align={align}
    >
      {logo}
      {menu ? <div className="ui-site-nav">{menu}</div> : null}
      {links ? <ul className="ui-site-links">{links}</ul> : null}
      {actions ? <div className="ui-site-actions">{actions}</div> : null}
      {links ? <MenuButton className="ui-site-menu" /> : null}
    </header>
  );
}

export type SiteFooterProps = ComponentProps<"footer"> & {
  /** The first column: a logo and a line of copy. */
  brand?: ReactNode;
  /** The last row: copyright, legal links. */
  bottom?: ReactNode;
};

/** The marketing footer. Its children are FooterSections. */
export function SiteFooter({
  className,
  brand,
  bottom,
  children,
  ...rest
}: SiteFooterProps) {
  return (
    <footer {...rest} className={cx("ui-site-footer", className)}>
      <div className="ui-footer-columns">
        {brand ? <div>{brand}</div> : null}
        {children}
      </div>
      {bottom ? <div className="ui-footer-bottom">{bottom}</div> : null}
    </footer>
  );
}

export function FooterSection({ title, children }: SidebarSectionProps) {
  return (
    <section>
      <h2>{title}</h2>
      <ul>{children}</ul>
    </section>
  );
}
