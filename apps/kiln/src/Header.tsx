import { LinkButton } from "@risinghq/ui/solid/button";
import { NavigationMenu } from "@risinghq/ui/solid/navigation-menu";
import { Search } from "@risinghq/ui/solid/search";
import { SiteHeader, SiteLogo } from "@risinghq/ui/solid/shell";
import { For } from "solid-js";

import { jobs, jobHref } from "./data/jobs.ts";
import { company, href, product, type Link } from "./data/site.ts";
import { Mark } from "./Mark.tsx";

const folded = [
  { title: "Product", links: product },
  { title: "Company", links: company },
];

const searchItems = [
  {
    type: "group" as const,
    label: "Pages",
    items: [
      { label: "Home", href: href.home },
      ...product,
      ...company,
      { label: "Sign up", href: href.signup },
    ].map((link) => ({ value: link.href, label: link.label })),
  },
  {
    type: "group" as const,
    label: "Open roles",
    items: jobs.map((job) => ({ value: jobHref(job), label: job.title })),
  },
];

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.81.06 1.23.83 1.23.83.72 1.23 1.88.87 2.34.67.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.83-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"
      />
    </svg>
  );
}

export function Header(props: { path: string }) {
  const current = (link: Link) => ({
    ...link,
    current: props.path.startsWith(link.href),
  });

  return (
    <SiteHeader
      scroll="lift"
      drawer="stagger"
      logo={
        <SiteLogo href={href.home} aria-label="Kiln, home">
          <Mark />
          Kiln
        </SiteLogo>
      }
      menu={
        <NavigationMenu
          label="Main"
          items={[
            { label: "Product", links: product.map(current) },
            { label: "Company", links: company.map(current) },
          ]}
        />
      }
      links={
        <For each={folded}>
          {(group) => (
            <li>
              <h2>{group.title}</h2>
              <ul>
                <For each={group.links}>
                  {(link) => (
                    <li>
                      <a
                        href={link.href}
                        aria-current={
                          current(link).current ? "page" : undefined
                        }
                      >
                        {link.label}
                      </a>
                    </li>
                  )}
                </For>
              </ul>
            </li>
          )}
        </For>
      }
      actions={
        <>
          <Search
            trigger="icon"
            label="Search"
            placeholder="Search pages and open roles"
            items={searchItems}
          />
          <LinkButton
            data-fold="hide"
            variant="ghost"
            href={href.github}
            aria-label="Kiln on GitHub"
          >
            <GitHubIcon />
          </LinkButton>
          <LinkButton variant="primary" href={href.signup}>
            Sign up
          </LinkButton>
        </>
      }
    />
  );
}
