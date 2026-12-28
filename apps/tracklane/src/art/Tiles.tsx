import { AppWindow, CardStack } from "@risinghq/ui/solid/art";
import { Code } from "@risinghq/ui/solid/code";
import { Badge } from "@risinghq/ui/solid/elements";
import { Icon } from "@risinghq/ui/solid/icon";
import {
  ArrowUp,
  Box,
  Check,
  ChevronDown,
  Circle,
  CircleCheck,
  CircleDot,
  Ellipsis,
  FileCode,
  FileText,
  GitMerge,
  GitPullRequest,
  ListChecks,
  MousePointer2,
  Route,
  Smartphone,
  Sparkles,
  Target,
  Workflow,
  Zap,
} from "lucide";
import { For, Show } from "solid-js";

import { Mark } from "../Mark.tsx";
import { type NavGroup, Shell } from "./Workspace.tsx";

/** A pile of documents with the newest in front. */
export function Specs() {
  return (
    <div class="specs">
      <CardStack behind={3}>
        <Icon icon={FileText} data-tone="teal" class="specs-icon" />
        <strong>Feature specs</strong>
        <span>Last updated 1h ago</span>
        <span class="specs-head">Requirements</span>
        <ol>
          <li>Close a sale while the till is offline</li>
          <li>Keep one number per receipt</li>
          <li>Send the queue in order when the network is back</li>
        </ol>
      </CardStack>
    </div>
  );
}

/** Initiative, project and issues as one tree. */
export function Hierarchy() {
  return (
    <div class="hierarchy">
      <span>
        <i class="hierarchy-dot">
          <Icon icon={Target} />
        </i>
        Company goals
      </span>
      <ul>
        <li>
          <span>
            <Icon icon={Smartphone} />
            Handheld till
          </span>
          <ul>
            <li>
              <Icon icon={Circle} />
              <i>PAY-418</i> Queue receipts offline
            </li>
            <li>
              <Icon icon={CircleDot} data-tone="amber" />
              <i>PAY-422</i> Shorten the first sync
            </li>
            <li>
              <Icon icon={CircleCheck} data-tone="green" />
              <i>PAY-397</i> New refund screen
            </li>
          </ul>
        </li>
        <li>
          <span>
            <Icon icon={Sparkles} />
            Platform upkeep
          </span>
        </li>
      </ul>
    </div>
  );
}

const RUNS: NavGroup[] = [
  {
    items: [
      { icon: Route, label: "Sort printer feedback", tone: "teal" },
      { icon: FileText, label: "Receipt queue spec", depth: 1 },
      { icon: FileText, label: "Why syncs stall at noon", depth: 1 },
      { icon: FileText, label: "Shop onboarding plan", depth: 1 },
      {
        icon: Workflow,
        label: "Tip rounding",
        selected: true,
        end: GitPullRequest,
      },
      { icon: Box, label: "Fix tax on refunds", end: GitPullRequest },
    ],
  },
];

const AGENTS = [
  "Triage agent",
  "Planning agent",
  "Coding agent",
  "Review agent",
  "Release agent",
  "Docs agent",
  "Support agent",
];

/** Several agent runs beside the one that is open, with the agent menu. */
export function Workbench() {
  return (
    <Shell title="Workbench" rail={2} groups={RUNS}>
      <div class="doc-bar">
        <Icon icon={Workflow} />
        Tip rounding
        <Icon icon={Ellipsis} />
      </div>
      <div class="bench">
        <span class="muted">Worked for 7 minutes</span>
        <p>
          Tips were rounded before tax, so a split bill could be one cent off. I
          moved the rounding to the end and added the three cases from the
          issue.
        </p>
        <div class="bench-flow">
          <span>Split bill</span>
          <span>Add tax</span>
          <span>Round once</span>
        </div>
        <div class="bench-menu" data-nest>
          <For each={AGENTS}>
            {(name, index) => (
              <span data-selected={index() === 2 ? "" : undefined}>
                {name}
                <Show when={index() === 2}>
                  <Icon icon={Check} />
                </Show>
              </span>
            )}
          </For>
        </div>
      </div>
    </Shell>
  );
}

const TYPE = `type Receipt = {
  number: string;
  total: Money;
  printedAt?: Date;
};`;

/** A coding agent's answer with the composer under it. */
export function CodingChat() {
  return (
    <AppWindow class="coding">
      <div class="coding-log">
        <span class="muted">Ran tests in till/receipts</span>
        <p>
          The number is now set when the sale closes, so a reprint keeps it. The
          type says so:
        </p>
        <Code code={TYPE} lang="ts" start={1} />
        <p>Should I open the pull request?</p>
      </div>
      <div class="coding-input">
        Yes, and ask Ines to review
        <span>
          <Icon icon={ArrowUp} />
        </span>
      </div>
    </AppWindow>
  );
}

type Finding = { text: string; tag?: string; done?: boolean };

const FINDINGS: { group: string; items: Finding[] }[] = [
  {
    group: "Bugs",
    items: [{ text: "A second reprint skips the offline queue" }],
  },
  {
    group: "Upkeep",
    items: [
      {
        text: "Move the tax table next to its tests",
        tag: "Non-blocking",
        done: true,
      },
    ],
  },
  {
    group: "Product",
    items: [
      { text: "Refunds lose the shop's own note", tag: "Side effect" },
      { text: "The spec asks for one number per sale", tag: "Unstated" },
    ],
  },
];

/** What the review agent found, grouped by kind. */
export function ReviewList() {
  return (
    <AppWindow
      class="review"
      title={
        <>
          <Mark size={16} /> Tracklane Review
        </>
      }
      actions={
        <>
          Show resolved 2 <Icon icon={Ellipsis} />
        </>
      }
    >
      <For each={FINDINGS}>
        {(section) => (
          <div class="review-group">
            <span class="muted">{section.group}</span>
            <For each={section.items}>
              {(item) => (
                <span class="review-item">
                  <Icon
                    icon={item.done ? CircleCheck : Circle}
                    data-tone={item.done ? "accent" : undefined}
                  />
                  {item.text}
                  <Show when={item.tag}>
                    <Badge>{item.tag}</Badge>
                  </Show>
                </span>
              )}
            </For>
          </div>
        )}
      </For>
    </AppWindow>
  );
}

const DIFF = `const total = lines.reduce(sum, 0);
const tip = round(total * rate);
const tax = round(total * taxRate);
return total + tip + tax;
const tip = total * rate;
const tax = total * taxRate;
return round(total + tip + tax);
}`;

/** One step of a guided review: why it changed, then the change. */
export function GuidedDiff() {
  return (
    <div class="guided">
      <strong class="guided-title">Round once, at the end</strong>
      <span class="muted guided-step">
        04 / 07
        <span>
          <i class="box" /> Reviewed
        </span>
      </span>
      <p>
        Tip and tax were each rounded on their own. Both now keep their full
        value until the total.
      </p>
      <span class="pill">
        <Icon icon={Route} /> Walkthrough <i>13</i>
      </span>
      <AppWindow
        title={
          <>
            <Icon icon={FileCode} /> total.ts <i>till/src/receipt</i>
          </>
        }
      >
        <Code
          code={DIFF}
          lang="ts"
          start={24}
          marks={{
            2: "remove",
            3: "remove",
            4: "remove",
            5: "add",
            6: "add",
            7: "add",
          }}
        />
      </AppWindow>
    </div>
  );
}

const CHORES: [string, boolean][] = [
  ["Fix failing checks", true],
  ["Resolve merge conflicts", true],
  ["Mark ready for review", false],
  ["Request reviewers", true],
  ["Answer agent comments", true],
  ["Answer human comments", true],
];

/** The menu that hands the chores of a pull request to an agent. */
export function AutopilotMenu() {
  return (
    <div class="autopilot">
      <span class="pill">
        <Icon icon={Zap} /> Autopilot <i>On</i> <Icon icon={ChevronDown} />
      </span>
      <div class="autopilot-menu">
        <span class="autopilot-row" data-selected>
          <Icon icon={Zap} /> Autopilot <i class="switch" data-on />
        </span>
        <div class="autopilot-list">
          <For each={CHORES}>
            {([label, on]) => (
              <span data-off={on ? undefined : ""}>
                <i class="box" data-on={on ? "" : undefined}>
                  <Show when={on}>
                    <Icon icon={Check} />
                  </Show>
                </i>
                {label}
              </span>
            )}
          </For>
        </div>
        <span class="autopilot-row">
          <Icon icon={GitMerge} /> Merge when ready <i class="switch" />
        </span>
      </div>
    </div>
  );
}

/** The form that sets when an automation runs and what it does. */
export function Automation() {
  return (
    <AppWindow class="automation">
      <span class="automation-title">
        <span class="doc-icon">
          <Icon icon={ListChecks} />
        </span>
        <strong>Weekly shop report</strong>
      </span>
      <div class="automation-box">
        <span class="pill">
          Schedule <Icon icon={ChevronDown} />
        </span>
        <span class="automation-when">
          Every
          <span class="pill">
            1 <Icon icon={ChevronDown} />
          </span>
          <span class="pill">
            weeks <Icon icon={ChevronDown} />
          </span>
          around
          <span class="pill">
            8 AM <Icon icon={ChevronDown} />
          </span>
        </span>
      </div>
      <span class="muted">Instructions</span>
      <div class="automation-box">
        <p>Write the Monday report for the Payments team.</p>
        <p>
          Read last week's closed issues and shop feedback. Lead with what
          changed for shops, then list what is stuck and who can move it.
        </p>
      </div>
      <span class="muted">
        <Icon icon={MousePointer2} /> Runs as the planning agent
      </span>
    </AppWindow>
  );
}
