// A documentation site: a header with search and the reader's look, a sidebar
// of page groups, and a page with its pager and contents. DocsHeader is the
// one part that needs the browser: hydrate it, and render the rest static
// inside an AppShell.

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/docs.css";
import { startShell } from "@risinghq/ui/theme/shell";
import type { CommandData } from "@ui-sdk/solid/command";
import { For, onSettled, Show, type ParentProps } from "solid-js";

import { ContextSelect, SchemeToggle, ThemeSelect } from "./prefs.tsx";
import { Search } from "./search.tsx";
import {
  AppHeader,
  Logo,
  Sidebar,
  SidebarLink,
  SidebarSection,
} from "./shell.tsx";

export type DocsLink = { title: string; href: string };
export type DocsGroup = { title: string; pages: DocsLink[] };
export type DocsHeading = { depth: number; slug: string; text: string };

export type DocsHeaderProps = {
  /** The site's name, beside the logo mark. */
  name: string;
  search: CommandData;
  /** Shown while the search is empty. */
  suggestions?: CommandData;
  /** Offers the size context select, for a kit that documents both. */
  contexts?: boolean;
  repository?: string;
};

export function DocsHeader(props: DocsHeaderProps) {
  onSettled(() => startShell());
  return (
    <AppHeader>
      <Logo href="/">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1" y="1" width="14" height="14" rx="3" />
        </svg>
        {props.name}
      </Logo>
      <div class="app-actions">
        <Search
          items={props.search}
          emptyItems={props.suggestions}
          placeholder="Search the docs"
        />
        <Show when={props.contexts}>
          <ContextSelect />
        </Show>
        <ThemeSelect />
        <SchemeToggle />
        <Show when={props.repository}>
          {(href) => (
            <a
              class="docs-repository"
              data-slot="button"
              data-size="sm"
              href={href()}
            >
              GitHub
            </a>
          )}
        </Show>
      </div>
    </AppHeader>
  );
}

export function DocsSidebar(props: { groups: DocsGroup[]; current: string }) {
  return (
    <Sidebar aria-label="Contents">
      <For each={props.groups}>
        {(group) => (
          <SidebarSection title={group.title}>
            <For each={group.pages}>
              {(page) => (
                <SidebarLink
                  href={page.href}
                  current={page.href === props.current}
                >
                  {page.title}
                </SidebarLink>
              )}
            </For>
          </SidebarSection>
        )}
      </For>
    </Sidebar>
  );
}

export type DocsPageProps = ParentProps<{
  group: string;
  title: string;
  lead?: string;
  prev?: DocsLink;
  next?: DocsLink;
  /** The page's h2 and h3; the contents column shows from two. */
  headings?: DocsHeading[];
}>;

export function DocsPage(props: DocsPageProps) {
  const headings = () => props.headings ?? [];
  return (
    <div class="doc-page">
      <article class="doc">
        <p class="doc-group">{props.group}</p>
        <h1>{props.title}</h1>
        <Show when={props.lead}>
          <p class="lead">{props.lead}</p>
        </Show>
        {props.children}
        <Pager prev={props.prev} next={props.next} />
      </article>
      <Show when={headings().length >= 2}>
        <Toc headings={headings()} />
      </Show>
    </div>
  );
}

function Pager(props: { prev?: DocsLink; next?: DocsLink }) {
  return (
    <nav class="doc-pager" aria-label="Pages">
      <Show when={props.prev} fallback={<span />}>
        {(page) => (
          <a href={page().href} rel="prev">
            <small>Previous</small>
            {page().title}
          </a>
        )}
      </Show>
      <Show when={props.next}>
        {(page) => (
          <a href={page().href} rel="next">
            <small>Next</small>
            {page().title}
          </a>
        )}
      </Show>
    </nav>
  );
}

function Toc(props: { headings: DocsHeading[] }) {
  return (
    <nav class="doc-toc" aria-label="On this page">
      <p>On this page</p>
      <ul>
        <For each={props.headings}>
          {(h) => (
            <li data-level={h.depth === 3 ? "3" : undefined}>
              <a href={`#${h.slug}`}>{h.text}</a>
            </li>
          )}
        </For>
      </ul>
    </nav>
  );
}
