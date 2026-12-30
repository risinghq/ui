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
  Topbar,
} from "@risinghq/ui/solid/shell";
import { Tree, type TreeItem } from "@risinghq/ui/solid/tree";
import type { JSX } from "@solidjs/web";
import {
  ArrowLeft,
  Box,
  CircleDot,
  CircleUser,
  IterationCw,
  Milestone,
  SquareKanban,
} from "lucide";
import { onSettled } from "solid-js";

import "./frame.css";
import { href as site } from "../data/plans.ts";
import { Mark } from "../Mark.tsx";
import { ISSUES, PROJECTS, href } from "./data.ts";
import { restore } from "./store.ts";

/** The page the frame is showing, so its link reads as current. */
export type Place =
  | "mine"
  | "issues"
  | "board"
  | "roadmap"
  | "cycles"
  | `project:${string}`;

const TEAM: TreeItem[] = [
  {
    value: "payments",
    label: "Payments",
    icon: <Icon icon={Box} class="team-mark" />,
    children: [
      {
        value: "issues",
        label: "Issues",
        icon: <Icon icon={CircleDot} />,
        href: href.issues,
      },
      {
        value: "board",
        label: "Board",
        icon: <Icon icon={SquareKanban} />,
        href: href.board,
      },
      {
        value: "cycles",
        label: "Cycles",
        icon: <Icon icon={IterationCw} />,
        href: href.cycles,
      },
      {
        value: "projects",
        label: "Projects",
        children: PROJECTS.map((p) => ({
          value: `project:${p.slug}`,
          label: p.name,
          href: href.project(p.slug),
        })),
      },
    ],
  },
];

/** The first crumb of every team page. */
export const TEAM_CRUMB: Crumb = {
  label: (
    <>
      <Icon icon={Box} class="team-mark" />
      Payments
    </>
  ),
  href: href.issues,
};

const views = [
  { value: href.home, label: "My issues" },
  { value: href.issues, label: "Issues" },
  { value: href.board, label: "Board" },
  { value: href.roadmap, label: "Roadmap" },
  { value: href.cycles, label: "Cycles" },
];

const searchItems = [
  { type: "group" as const, label: "Go to", items: views },
  {
    type: "group" as const,
    label: "Projects",
    items: PROJECTS.map((p) => ({
      value: href.project(p.slug),
      label: p.name,
    })),
  },
  {
    type: "group" as const,
    label: "Issues",
    items: ISSUES.map((i) => ({
      value: href.issue(i.id),
      label: `${i.id} ${i.title}`,
    })),
  },
];

export function Frame(props: {
  place?: Place;
  /** The trail in the top bar, ending with the page itself. */
  crumbs: Crumb[];
  /** Buttons at the end of the top bar. */
  actions?: JSX.Element;
  /** A Panel after Main. */
  panel?: JSX.Element;
  children: JSX.Element;
}) {
  onSettled(() => restore());
  const place = () => props.place;
  return (
    <AppShell frame="viewport">
      <SkipLink />
      <Sidebar resizable>
        <header>
          <Logo href={href.home}>
            <Mark size={18} />
            Tracklane
          </Logo>
        </header>
        <Search
          items={searchItems}
          emptyItems={[searchItems[0]!, searchItems[1]!]}
          label="Search"
          placeholder="Search issues, projects and views"
        />
        <SidebarSection>
          <SidebarLink
            href={href.home}
            current={place() === "mine"}
            icon={<Icon icon={CircleUser} />}
          >
            My issues
          </SidebarLink>
          <SidebarLink
            href={href.roadmap}
            current={place() === "roadmap"}
            icon={<Icon icon={Milestone} />}
          >
            Roadmap
          </SidebarLink>
        </SidebarSection>
        <section>
          <h2>Your teams</h2>
          <Tree
            label="Your teams"
            items={TEAM}
            current={place()}
            defaultExpanded={["payments"]}
          />
        </section>
        <footer>
          <a class="app-back" href={site.home}>
            <Icon icon={ArrowLeft} />
            Tracklane site
          </a>
          <CollapseButton />
        </footer>
      </Sidebar>
      <Main>
        <Topbar>
          <Breadcrumbs items={props.crumbs} />
          <span class="ui-app-actions">{props.actions}</span>
        </Topbar>
        {props.children}
      </Main>
      {props.panel}
    </AppShell>
  );
}
