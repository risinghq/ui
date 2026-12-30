import { AppWindow } from "@risinghq/ui/solid/art";
import { Avatar } from "@risinghq/ui/solid/avatar";
import { Icon, type IconNode } from "@risinghq/ui/solid/icon";
import type { JSX } from "@solidjs/web";
import {
  Bell,
  Box,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  CircleDot,
  Ellipsis,
  FileText,
  GitPullRequest,
  House,
  Inbox,
  Link,
  MousePointer2,
  Plus,
  Route,
  Search,
  Star,
  Target,
  Users,
  Workflow,
  Zap,
} from "lucide";
import { For, Show } from "solid-js";

import { Mark } from "../Mark.tsx";

export type NavItem = {
  icon: IconNode;
  label: string;
  selected?: boolean;
  tone?: "teal" | "amber" | "green";
  depth?: number;
  end?: IconNode;
};

export type NavGroup = { label?: string; items: NavItem[] };

const RAIL = [House, Inbox, MousePointer2, GitPullRequest, Search];

/** The frame every Tracklane picture shares: rail, sidebar and main pane. */
export function Shell(props: {
  title: string;
  rail: number;
  groups: NavGroup[];
  children: JSX.Element;
}) {
  return (
    <AppWindow class="shell">
      <div class="shell-body">
        <div class="shell-rail">
          <Mark size={18} />
          <For each={RAIL}>
            {(icon, index) => (
              <span data-selected={index() === props.rail ? "" : undefined}>
                <Icon icon={icon} />
              </span>
            )}
          </For>
        </div>
        <div class="shell-side">
          <div class="shell-side-head">
            <strong>{props.title}</strong>
            <Icon icon={Ellipsis} />
            <span class="shell-add">
              <Icon icon={Plus} />
            </span>
          </div>
          <For each={props.groups}>
            {(group) => (
              <div class="shell-group">
                <Show when={group.label}>
                  <span class="shell-label">
                    {group.label}
                    <Icon icon={ChevronDown} />
                  </span>
                </Show>
                <For each={group.items}>
                  {(item) => (
                    <span
                      class="shell-item"
                      data-selected={item.selected ? "" : undefined}
                      data-depth={item.depth}
                    >
                      <Icon icon={item.icon} data-tone={item.tone} />
                      <span>{item.label}</span>
                      <Show when={item.end}>
                        {(end) => <Icon icon={end()} data-tone="green" />}
                      </Show>
                    </span>
                  )}
                </For>
              </div>
            )}
          </For>
        </div>
        <div class="shell-main">{props.children}</div>
      </div>
    </AppWindow>
  );
}

const GROUPS: NavGroup[] = [
  {
    items: [
      { icon: CircleDot, label: "Issues" },
      { icon: FileText, label: "Documents" },
      { icon: Zap, label: "Pulse" },
    ],
  },
  {
    label: "Favorites",
    items: [
      { icon: Route, label: "Offline receipts", selected: true, tone: "teal" },
      { icon: Users, label: "Research notes", tone: "amber" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { icon: House, label: "Home" },
      { icon: Workflow, label: "Automations" },
      { icon: Target, label: "Initiatives" },
      { icon: Box, label: "Projects" },
      { icon: Ellipsis, label: "More" },
    ],
  },
  {
    label: "Your teams",
    items: [
      { icon: Box, label: "Payments", tone: "teal" },
      { icon: House, label: "Home", depth: 1 },
      { icon: Workflow, label: "Automations", depth: 1 },
      { icon: Target, label: "Initiatives", depth: 1 },
    ],
  },
];

const TABS = ["Overview", "Activity", "Signals", "Issues"];
const RESOURCES = ["Support themes", "Printer survey", "Failure rates"];

/** The project page in the hero. */
export function Workspace() {
  return (
    <Shell title="Home" rail={0} groups={GROUPS}>
      <div class="doc-bar">
        <Icon icon={Box} data-tone="teal" />
        Payments
        <Icon icon={ChevronRight} />
        <Icon icon={Route} data-tone="teal" />
        Offline receipts
        <Icon icon={Star} data-tone="amber" fill="currentColor" />
        <Icon icon={Ellipsis} />
        <span class="doc-bar-end">
          <Icon icon={Link} />
          <Icon icon={Bell} />
        </span>
      </div>
      <div class="doc-tabs">
        <For each={TABS}>
          {(tab, index) => (
            <span class="pill" data-selected={index() === 0 ? "" : undefined}>
              {tab}
            </span>
          )}
        </For>
        <span class="doc-bar-end">
          <span class="pill">
            <Icon icon={ChartNoAxesColumn} />
          </span>
          <span class="pill">
            <Icon icon={Zap} />
            Autopilot <i>On</i>
            <Icon icon={ChevronDown} />
          </span>
          <span class="pill">
            <Icon icon={MousePointer2} />
            Agent
          </span>
        </span>
      </div>
      <div class="ui-doc">
        <span class="doc-icon">
          <Icon icon={Route} />
        </span>
        <strong class="doc-title">Offline receipts</strong>
        <span>Print and send a receipt when the connection drops</span>
        <span class="doc-facts">
          <span>
            <Icon icon={CircleDashed} data-tone="amber" />
            In progress
          </span>
          <span>
            <Icon icon={ChartNoAxesColumn} />
            High
          </span>
          <span>
            <Avatar name="Ines Duarte" />
            Ines
          </span>
          <span>
            <Icon icon={Users} />4 members
          </span>
          <span class="pill">
            <Icon icon={CalendarDays} />
            Sep 14 → Nov 30
          </span>
        </span>
        <span class="shell-label">
          Resources
          <Icon icon={ChevronDown} />
        </span>
        <span class="doc-facts">
          <For each={RESOURCES}>
            {(name) => (
              <span>
                <Icon icon={FileText} />
                {name}
              </span>
            )}
          </For>
        </span>
        <strong class="doc-heading">Direction</strong>
        <p>
          A receipt is the last thing a shop hands over, and today it fails with
          the network. The cashier reprints it, the buyer waits, and the total
          on paper can differ from the total we store.
        </p>
        <p>
          We want the till to close a sale with no connection at all. First, a
          local queue that survives a restart. After that, one number per
          receipt that never changes once it is printed.
        </p>
      </div>
    </Shell>
  );
}
