import { LinkButton } from "@risinghq/ui/solid/button";
import { Search } from "@risinghq/ui/solid/search";
import { SiteHeader, SiteLogo } from "@risinghq/ui/solid/shell";
import { For } from "solid-js";

import { books, bookHref } from "./data/books.ts";
import { episodes, episodeHref } from "./data/episodes.ts";
import { essays, essayHref } from "./data/essays.ts";
import { headerLinks, href } from "./data/site.ts";

const searchItems = [
  {
    type: "group" as const,
    label: "Essays",
    items: essays.map((e) => ({ value: essayHref(e), label: e.title })),
  },
  {
    type: "group" as const,
    label: "Podcast",
    items: episodes.map((e) => ({ value: episodeHref(e), label: e.title })),
  },
  {
    type: "group" as const,
    label: "Books",
    items: books.map((b) => ({ value: bookHref(b), label: b.title })),
  },
  {
    type: "group" as const,
    label: "Pages",
    items: [
      { value: href.newsletter, label: "Sunday Notes newsletter" },
      { value: href.membership, label: "Membership" },
      { value: href.best, label: "Best essays" },
      { value: href.about, label: "About Longhand" },
    ],
  },
];

export function Header(props: { path: string }) {
  const current = (link: string) =>
    props.path.startsWith(link) ? "page" : undefined;

  return (
    <SiteHeader
      position="static"
      align="end"
      logo={
        <SiteLogo href={href.home}>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <path
              d="M5 19c3-1 4-4 5-8s2-7 5-7c2 0 2 2 1 3s-4 1-5 4-1 6 1 6 4-2 6-4"
              fill="none"
              stroke="var(--brick)"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
          Longhand
        </SiteLogo>
      }
      links={
        <>
          <For each={headerLinks}>
            {(link) => (
              <li>
                <a href={link.href} aria-current={current(link.href)}>
                  {link.label}
                </a>
              </li>
            )}
          </For>
          <li data-fold="only">
            <a href={href.login} aria-current={current(href.login)}>
              Log In
            </a>
          </li>
          <li data-fold="only">
            <a href={href.membership} aria-current={current(href.membership)}>
              Become a Member
            </a>
          </li>
        </>
      }
      actions={
        <>
          <LinkButton class="key" data-fold="hide" href={href.login}>
            Log In
          </LinkButton>
          <Search
            trigger="icon"
            label="Search"
            placeholder="Search essays, episodes and books"
            items={searchItems}
          />
          <LinkButton data-fold="hide" variant="primary" href={href.membership}>
            Become a Member
          </LinkButton>
        </>
      }
    />
  );
}
