import { LinkButton } from "@risinghq/ui/solid/button";
import { NavigationMenu } from "@risinghq/ui/solid/navigation-menu";
import { SiteHeader, SiteLogo } from "@risinghq/ui/solid/shell";
import { For } from "solid-js";

import { glyphs } from "./data/glyphs.ts";
import {
  company,
  contactHref,
  customersHref,
  developersHref,
  industries,
  to,
  uses,
} from "./data/site.ts";

type Entry = (typeof uses)[number];

const customers = { label: "Customers", href: customersHref };
const developers = { label: "Developers", href: developersHref };
const folded = [
  { title: "Use cases", links: uses },
  { title: "Industries", links: industries },
  { title: "Company", links: company },
];

function Tile(props: { entry: Entry }) {
  return (
    <span class="glyph" data-ground={props.entry.ground}>
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path d={glyphs[props.entry.href.split("/").at(-2) ?? ""]} />
      </svg>
    </span>
  );
}

function FoldedLink(props: { label: string; href: string; current: boolean }) {
  return (
    <li>
      <a href={props.href} aria-current={props.current ? "page" : undefined}>
        {props.label}
      </a>
    </li>
  );
}

export function Header(props: { path: string }) {
  const tiled = (entries: Entry[]) =>
    entries.map((entry) => ({
      label: entry.label,
      href: entry.href,
      description: entry.description,
      icon: <Tile entry={entry} />,
      current: entry.href === props.path,
    }));
  const plain = (link: { label: string; href: string }) => ({
    ...link,
    current: link.href === props.path,
  });

  return (
    <SiteHeader
      scroll="lift hide"
      drawer="stagger"
      logo={
        <SiteLogo href={to("/")} aria-label="Tamber, home">
          <svg
            viewBox="0 0 20 20"
            width="20"
            height="20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M1 2h18v5.5h-6V18H7V7.5H1z" />
          </svg>
          Tamber
        </SiteLogo>
      }
      menu={
        <NavigationMenu
          label="Main"
          items={[
            {
              label: "Solutions",
              groups: [
                { label: "Use cases", links: tiled(uses) },
                { label: "Industries", links: tiled(industries) },
              ],
            },
            plain(customers),
            { label: "Company", links: company.map(plain) },
            plain(developers),
          ]}
        />
      }
      links={
        <>
          <For each={folded}>
            {(group) => (
              <li>
                <h2>{group.title}</h2>
                <ul>
                  <For each={group.links}>
                    {(link) => <FoldedLink {...plain(link)} />}
                  </For>
                </ul>
              </li>
            )}
          </For>
          <FoldedLink {...plain(customers)} />
          <FoldedLink {...plain(developers)} />
        </>
      }
      actions={<LinkButton href={contactHref}>Contact sales</LinkButton>}
    />
  );
}
