import { Breadcrumbs, type Crumb } from "@risinghq/ui/solid/elements";
import { Icon } from "@risinghq/ui/solid/icon";
import { Search } from "@risinghq/ui/solid/search";
import {
  AppShell,
  CollapseButton,
  Logo,
  Main,
  Sidebar,
  SidebarLink,
  SidebarSection,
  SkipLink,
  TabBar,
  TabBarLink,
  Topbar,
} from "@risinghq/ui/solid/shell";
import type { JSX } from "@solidjs/web";
import { ArrowLeft, Globe, History, Workflow } from "lucide";
import { For, Show, createMemo, onSettled } from "solid-js";

import "./frame.css";
import { href as site } from "../data/site.ts";
import { Mark } from "../Mark.tsx";
import { href } from "./data.ts";
import { pipelines, restore } from "./store.ts";

/** The page the frame is showing, so its link reads as current. */
export type Place = "pipelines" | "runs" | "regions";

const PLACES = [
  {
    place: "pipelines",
    label: "Pipelines",
    href: href.home,
    icon: Workflow,
  },
  { place: "runs", label: "Runs", href: href.runs, icon: History },
  { place: "regions", label: "Regions", href: href.regions, icon: Globe },
] as const;

const views = [
  ...PLACES.map((p) => ({ value: p.href, label: p.label })),
  { value: href.create, label: "New pipeline" },
];

export function Frame(props: {
  place: Place;
  /** The trail in the top bar, ending with the page itself. */
  crumbs: Crumb[];
  title: string;
  summary?: string;
  /** Buttons at the end of the top bar. */
  actions?: JSX.Element;
  /** A Panel after Main. */
  panel?: JSX.Element;
  /** Main fills the window and its last child takes the height left over. */
  fill?: boolean;
  children: JSX.Element;
}) {
  onSettled(() => restore());
  const searchItems = createMemo(() => [
    { type: "group" as const, label: "Go to", items: views },
    {
      type: "group" as const,
      label: "Pipelines",
      items: pipelines().map((p) => ({
        value: href.pipeline(p.slug),
        label: p.name,
      })),
    },
  ]);
  return (
    <AppShell frame="viewport">
      <SkipLink />
      <Sidebar resizable>
        <header>
          <Logo href={href.home}>
            <Mark size={18} />
            Kiln
          </Logo>
        </header>
        <Search
          items={searchItems()}
          emptyItems={searchItems()}
          label="Search"
          placeholder="Search pipelines and pages"
        />
        <SidebarSection>
          <For each={PLACES}>
            {(entry) => (
              <SidebarLink
                href={entry.href}
                current={props.place === entry.place}
                icon={<Icon icon={entry.icon} />}
              >
                {entry.label}
              </SidebarLink>
            )}
          </For>
        </SidebarSection>
        <footer>
          <a class="app-back" href={site.home}>
            <Icon icon={ArrowLeft} />
            Kiln site
          </a>
          <CollapseButton />
        </footer>
      </Sidebar>
      <Main class={props.fill ? "console-fill" : undefined}>
        <Topbar>
          <Breadcrumbs items={props.crumbs} />
          <span class="ui-app-actions">{props.actions}</span>
        </Topbar>
        <header class="console-head">
          <h1>{props.title}</h1>
          <Show when={props.summary}>
            <p aria-live="polite">{props.summary}</p>
          </Show>
        </header>
        {props.children}
      </Main>
      {props.panel}
      <TabBar>
        <For each={PLACES}>
          {(entry) => (
            <TabBarLink
              href={entry.href}
              current={props.place === entry.place}
              icon={<Icon icon={entry.icon} />}
            >
              {entry.label}
            </TabBarLink>
          )}
        </For>
      </TabBar>
    </AppShell>
  );
}
