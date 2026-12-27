// The theme styles one markup, so a Vue part must render what the Solid part
// renders for the same props.

import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";
import { createSSRApp, h, type VNodeChild } from "vue";
import { renderToString as renderVue } from "vue/server-renderer";

import * as VueAvatar from "../../vue/src/avatar.ts";
import * as VueBlocks from "../../vue/src/blocks.ts";
import * as VueButton from "../../vue/src/button.ts";
import * as VueCarousel from "../../vue/src/carousel.ts";
import * as VueTable from "../../vue/src/data-table.ts";
import * as VueDisclosure from "../../vue/src/disclosure.ts";
import * as VueElements from "../../vue/src/elements.ts";
import * as VueField from "../../vue/src/field.ts";
import * as VueLayout from "../../vue/src/layout.ts";
import * as VueMotifs from "../../vue/src/motifs.ts";
import * as VueOverlay from "../../vue/src/overlay.ts";
import * as VueRange from "../../vue/src/range.ts";
import * as VueSearch from "../../vue/src/search.ts";
import * as VueSection from "../../vue/src/section.ts";
import * as VueShell from "../../vue/src/shell.ts";
import * as SolidAvatar from "../src/avatar.tsx";
import * as SolidBlocks from "../src/blocks.tsx";
import * as SolidButton from "../src/button.tsx";
import * as SolidCarousel from "../src/carousel.tsx";
import * as SolidTable from "../src/data-table.tsx";
import * as SolidDisclosure from "../src/disclosure.tsx";
import * as SolidElements from "../src/elements.tsx";
import * as SolidField from "../src/field.tsx";
import * as SolidLayout from "../src/layout.tsx";
import * as SolidMotifs from "../src/motifs.tsx";
import * as SolidOverlay from "../src/overlay.tsx";
import * as SolidRange from "../src/range.tsx";
import * as SolidSearch from "../src/search.tsx";
import * as SolidSection from "../src/section.tsx";
import * as SolidShell from "../src/shell.tsx";

/** Attributes whose value is an id each framework makes up. */
const GENERATED =
  /^(id|for|aria-(controls|describedby|labelledby|activedescendant))$/;

/** What `@ui-sdk` writes for itself: no part that shows it needs it. */
const UNREAD = /^data-(activation-direction|loading-status|progressing)$/;
const UNREAD_PROPERTY = /--progress-value:[^;]*;?/;

/** A closed panel, which Vue keeps in the page for the browser's search. */
const CLOSED_PANEL = /<div[^>]* hidden="until-found"[^>]*>[^<]*<\/div>/g;

function attribute(name: string, value = ""): string {
  if (GENERATED.test(name)) return `${name}="#"`;
  if (name === "class")
    return `class="${value.split(/\s+/).filter(Boolean).toSorted().join(" ")}"`;
  if (name === "style")
    return `style="${value
      .replaceAll(/\s*([:;])\s*/g, "$1")
      .replace(UNREAD_PROPERTY, "")
      .replace(/;$/, "")}"`;
  return `${name}="${value}"`;
}

const TAG = /<([\w-]+)((?:\s+[^\s=>/]+(?:=(?:"[^"]*"|[^\s">]+))?)*)\s*\/?>/g;
const ATTRIBUTE = /([^\s=]+)(?:="([^"]*)"|=\S+)?/g;

/** An id nothing in the markup names is one framework's own bookkeeping. */
const isNamed = (html: string, id: string) =>
  [...html.matchAll(/ (?:for|aria-[a-z]+)="([^"]*)"/g)].some(([, ids]) =>
    ids!.split(" ").includes(id),
  );

/** One tag or text run per line, without what differs by framework alone:
 * hydration marks, attribute order, ids and spacing. */
function markup(rendered: string): string {
  const html = rendered
    .replaceAll(/<!--[\s\S]*?-->/g, "")
    .replaceAll(CLOSED_PANEL, "");
  const isPart = (name: string, value: string) => {
    if (name === "id") return isNamed(html, value);
    if (name === "aria-controls") return html.includes(` id="${value}"`);
    return name !== "_hk" && !UNREAD.test(name);
  };

  return html
    .replaceAll(TAG, (_, tag: string, attrs: string) => {
      const list = [...attrs.matchAll(ATTRIBUTE)]
        .filter(([, name, value]) => isPart(name!, value!))
        .map(([, name, value]) => attribute(name!, value))
        .filter((text) => text !== 'class=""' && text !== 'style=""')
        .toSorted();
      return `\n<${[tag, ...list].join(" ")}>`;
    })
    .replaceAll(/<\/(circle|path|input|img|line|rect)>/g, "")
    .replaceAll("</", "\n</")
    .trim();
}

const solid = (view: () => unknown) => markup(renderToString(view as never));
const vue = async (view: () => VNodeChild) =>
  markup(await renderVue(createSSRApp({ render: view })));

const people = [
  { id: "a", name: "Ada", amount: 3 },
  { id: "b", name: "Bo", amount: 1 },
];
type Person = (typeof people)[number];
const byName = (row: Person, query: string) => row.name.includes(query);
const slides = [
  { label: "One", content: "First" },
  { label: "Two", content: "Second" },
];
const tabs = [
  { value: "a", label: "A", content: "Alpha" },
  { value: "b", label: "B", content: "Beta" },
];
const points = [
  { title: "Fast", text: "It is.", tag: "new", href: "/fast" },
  { title: "Small" },
];

const CASES: [string, () => unknown, () => VNodeChild][] = [
  [
    "Button",
    () => (
      <SolidButton.Button variant="primary" size="sm">
        Save
      </SolidButton.Button>
    ),
    () => h(VueButton.Button, { variant: "primary", size: "sm" }, () => "Save"),
  ],
  [
    "TextButton",
    () => <SolidButton.TextButton>Resend</SolidButton.TextButton>,
    () => h(VueButton.TextButton, () => "Resend"),
  ],
  [
    "LinkButton",
    () => <SolidButton.LinkButton href="/a">Go</SolidButton.LinkButton>,
    () => h(VueButton.LinkButton, { href: "/a" }, () => "Go"),
  ],
  [
    "LinkButton with no target",
    () => <SolidButton.LinkButton>Next</SolidButton.LinkButton>,
    () => h(VueButton.LinkButton, () => "Next"),
  ],
  [
    "Avatar",
    () => <SolidAvatar.Avatar name="Ada Lovelace" size="sm" />,
    () => h(VueAvatar.Avatar, { name: "Ada Lovelace", size: "sm" }),
  ],
  [
    "Stat",
    () => (
      <SolidElements.Stat
        label="Sales"
        value="10"
        delta="+1"
        trend="up"
        chart="chart"
      />
    ),
    () =>
      h(VueElements.Stat, {
        label: "Sales",
        value: "10",
        delta: "+1",
        trend: "up",
        chart: "chart",
      }),
  ],
  [
    "Table",
    () => <SolidElements.Table stack />,
    () => h(VueElements.Table, { stack: true }),
  ],
  [
    "EmptyState",
    () => <SolidElements.EmptyState title="None" description="Add one" />,
    () => h(VueElements.EmptyState, { title: "None", description: "Add one" }),
  ],
  [
    "PointList",
    () => (
      <SolidElements.PointList
        items={points}
        columns={2}
        frame="card"
        numbered
      />
    ),
    () =>
      h(VueElements.PointList, {
        items: points,
        columns: 2,
        frame: "card",
        numbered: true,
      }),
  ],
  [
    "CodeBlock",
    () => <SolidElements.CodeBlock>bun add</SolidElements.CodeBlock>,
    () => h(VueElements.CodeBlock, () => "bun add"),
  ],
  [
    "TextField",
    () => (
      <SolidField.TextField
        label="Email"
        name="email"
        description="Work address"
        error="Enter an email"
      />
    ),
    () =>
      h(VueField.TextField, {
        label: "Email",
        name: "email",
        description: "Work address",
        error: "Enter an email",
      }),
  ],
  [
    "Tabs",
    () => <SolidDisclosure.Tabs label="Parts" items={tabs} interval={4000} />,
    () =>
      h(VueDisclosure.Tabs, { label: "Parts", items: tabs, interval: 4000 }),
  ],
  [
    "Accordion",
    () => (
      <SolidDisclosure.Accordion
        items={[{ value: "a", title: "A", content: "Alpha" }]}
      />
    ),
    () =>
      h(VueDisclosure.Accordion, {
        items: [{ value: "a", title: "A", content: "Alpha" }],
      }),
  ],
  [
    "Carousel",
    () => <SolidCarousel.Carousel label="Work" slides={slides} />,
    () => h(VueCarousel.Carousel, { label: "Work", slides }),
  ],
  [
    "DataTable",
    () => (
      <SolidTable.DataTable
        label="People"
        rows={people}
        rowKey={(row) => row.id}
        columns={[
          { key: "name", header: "Name", sort: true },
          { key: "amount", header: "Amount", align: "end" },
        ]}
        rowHref={(row) => `/${row.id}`}
        search={byName}
        filters="Filters"
        stack
      />
    ),
    () =>
      h(VueTable.DataTable<Person>, {
        label: "People",
        rows: people,
        rowKey: (row) => row.id,
        columns: [
          { key: "name", header: "Name", sort: true },
          { key: "amount", header: "Amount", align: "end" },
        ],
        rowHref: (row) => `/${row.id}`,
        search: byName,
        filters: "Filters",
        stack: true,
      }),
  ],
  [
    "Dialog",
    () => <SolidOverlay.Dialog trigger="Open" title="Title" />,
    () => h(VueOverlay.Dialog, { trigger: "Open", title: "Title" }),
  ],
  [
    "Progress",
    () => <SolidRange.Progress label="Upload" value={40} hideLabel />,
    () => h(VueRange.Progress, { label: "Upload", value: 40, hideLabel: true }),
  ],
  [
    "Search",
    () => <SolidSearch.Search items={[]} trigger="icon" />,
    () => h(VueSearch.Search, { items: [], trigger: "icon" }),
  ],
  [
    "PageHeader",
    () => (
      <SolidLayout.PageHeader title="Films" description="All" actions="New" />
    ),
    () =>
      h(VueLayout.PageHeader, {
        title: "Films",
        description: "All",
        actions: "New",
      }),
  ],
  [
    "Section",
    () => (
      <SolidSection.Section>
        <SolidSection.Heading>Title</SolidSection.Heading>
        <SolidSection.Lead>Lead</SolidSection.Lead>
      </SolidSection.Section>
    ),
    () =>
      h(VueSection.Section, () => [
        h(VueSection.Heading, () => "Title"),
        h(VueSection.Lead, () => "Lead"),
      ]),
  ],
  [
    "Hero",
    () => <SolidBlocks.Hero title="Title" lead="Words" actions="Start" />,
    () =>
      h(VueBlocks.Hero, {
        title: "Title",
        lead: "Words",
        actions: "Start",
      }),
  ],
  [
    "FAQ",
    () => (
      <SolidBlocks.FAQ
        title="Questions"
        items={[{ question: "Why?", answer: "Because." }]}
      />
    ),
    () =>
      h(VueBlocks.FAQ, {
        title: "Questions",
        items: [{ question: "Why?", answer: "Because." }],
      }),
  ],
  [
    "Marquee",
    () => (
      <SolidMotifs.Marquee label="Logos" reverse pauseOnHover={false}>
        Row
      </SolidMotifs.Marquee>
    ),
    () =>
      h(
        VueMotifs.Marquee,
        { label: "Logos", reverse: true, pauseOnHover: false },
        () => "Row",
      ),
  ],
  [
    "WordRotator",
    () => <SolidMotifs.WordRotator words={["one", "two"]} />,
    () => h(VueMotifs.WordRotator, { words: ["one", "two"] }),
  ],
  [
    "NumberTicker",
    () => <SolidMotifs.NumberTicker value={1234} />,
    () => h(VueMotifs.NumberTicker, { value: 1234 }),
  ],
  [
    "NumberRoll",
    () => <SolidMotifs.NumberRoll value={12.5} />,
    () => h(VueMotifs.NumberRoll, { value: 12.5 }),
  ],
  [
    "ScrambleText",
    () => <SolidMotifs.ScrambleText text="Scene two" />,
    () => h(VueMotifs.ScrambleText, { text: "Scene two" }),
  ],
  [
    "WordReveal",
    () => <SolidMotifs.WordReveal text="Two words" as="h2" />,
    () => h(VueMotifs.WordReveal, { text: "Two words", as: "h2" }),
  ],
  [
    "AppShell",
    () => (
      <SolidShell.AppShell>
        <SolidShell.SkipLink />
        <SolidShell.Sidebar resizable>
          <SolidShell.SidebarLink href="/" current>
            Home
          </SolidShell.SidebarLink>
        </SolidShell.Sidebar>
        <SolidShell.Main>Page</SolidShell.Main>
        <SolidShell.Panel foldable>Details</SolidShell.Panel>
        <SolidShell.TabBar>
          <SolidShell.TabBarLink href="/" icon="i" current>
            Home
          </SolidShell.TabBarLink>
        </SolidShell.TabBar>
      </SolidShell.AppShell>
    ),
    () =>
      h(VueShell.AppShell, () => [
        h(VueShell.SkipLink),
        h(VueShell.Sidebar, { resizable: true }, () =>
          h(VueShell.SidebarLink, { href: "/", current: true }, () => "Home"),
        ),
        h(VueShell.Main, () => "Page"),
        h(VueShell.Panel, { foldable: true }, () => "Details"),
        h(VueShell.TabBar, () =>
          h(
            VueShell.TabBarLink,
            { href: "/", icon: "i", current: true },
            () => "Home",
          ),
        ),
      ]),
  ],
  [
    "SiteHeader",
    () => (
      <SolidShell.SiteHeader
        logo="Logo"
        links={<li>Docs</li>}
        menu="Menu"
        actions="Sign in"
        scroll="lift"
        align="end"
      />
    ),
    () =>
      h(VueShell.SiteHeader, {
        logo: "Logo",
        links: h("li", "Docs"),
        menu: "Menu",
        actions: "Sign in",
        scroll: "lift",
        align: "end",
      }),
  ],
];

test.each(CASES)("%s renders the same markup in Vue", async (_, a, b) => {
  expect(await vue(b)).toBe(solid(a));
});
