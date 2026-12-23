import type { Point } from "@risinghq/ui/solid/elements";
import {
  FlaskConical,
  MessageCircleQuestionMark,
  NotebookPen,
  Siren,
  Split,
  Telescope,
} from "lucide";

export type Status = "backlog" | "todo" | "progress" | "review" | "done";

export type CardItem = {
  id?: string;
  title: string;
  note: string;
  status: Status;
};

export type Scene = {
  /** The line under the strip while this window is the active one. */
  caption: string;
  agent: string;
  /** The model the agent runs, shown beside its name. */
  model?: string;
  question: string;
  context: string;
  seconds: number;
  reasoning: string;
  answer: string;
  /** A tool the agent runs after its answer, timed in seconds. */
  tool?: { label: string; seconds: number; detail: string };
  /** Files the answer cites, shown under it. */
  files?: string[];
  card: { title: string; summary?: string; items: CardItem[] };
  closing: string;
};

export const scenes: Scene[] = [
  {
    caption: "Identify urgent tasks",
    agent: "Tracklane Agent",
    model: "Kestrel 4.5",
    question:
      "What are the three most important customer requests around permissions? Add them to the Access Controls project.",
    context: "Access Controls",
    seconds: 9,
    reasoning:
      "Read 214 customer requests that mention roles, permissions or access. Ranked them by the number of customers who asked and the plan each customer is on.",
    answer:
      "Three requests come up most. I added them to Access Controls, each with the customers who asked.",
    card: {
      title: "Access Controls",
      items: [
        {
          id: "ACC-412",
          title: "Custom roles per team",
          note: "38 customers",
          status: "todo",
        },
        {
          id: "ACC-418",
          title: "Read-only guests",
          note: "27 customers",
          status: "todo",
        },
        {
          id: "ACC-421",
          title: "Audit log for permission changes",
          note: "19 customers",
          status: "backlog",
        },
      ],
    },
    closing:
      "Each issue links back to its requests, so the customers hear when it ships.",
  },
  {
    caption: "Triage at scale",
    agent: "Triage Intelligence",
    question:
      "Review today's mobile triage and group the issues by what should happen next.",
    context: "Mobile Triage",
    seconds: 14,
    reasoning:
      "Read 23 new issues in Mobile Triage. Matched each one against open issues, this week's releases and the labels the team uses.",
    answer: "23 issues came in today. Thirteen of them fall into three groups.",
    card: {
      title: "Mobile Triage",
      items: [
        {
          title: "Merge into MOB-1244, the iOS login loop",
          note: "6 issues",
          status: "done",
        },
        {
          title: "Move to the Payments team",
          note: "4 issues",
          status: "progress",
        },
        {
          title: "Ask the reporter for steps to reproduce",
          note: "3 issues",
          status: "todo",
        },
      ],
    },
    closing:
      "The other 10 are ready to accept. Say the word and I'll move them to the Mobile backlog.",
  },
  {
    caption: "Stay ahead of risk",
    agent: "Tracklane Agent",
    model: "Kestrel 4.5",
    question: "What could delay the API launch?",
    context: "API launch",
    seconds: 12,
    reasoning:
      "Read the project's milestones, its 31 open issues and the last two weekly updates. Looked for blocked issues and issues with no owner.",
    answer:
      "Two issues put the 8 July launch at risk. Authentication testing is blocked, and the migration guide has no owner. I drafted a project update with the next steps.",
    card: {
      title: "API launch",
      summary:
        "At risk. Authentication testing waits on an open API change, and nobody owns the migration guide.",
      items: [
        {
          id: "ENG-2557",
          title: "Authentication testing",
          note: "Blocked",
          status: "progress",
        },
        {
          id: "ENG-2512",
          title: "Migration guide",
          note: "No owner",
          status: "todo",
        },
      ],
    },
    closing:
      "The update is a draft. Post it from the project page once you agree.",
  },
  {
    caption: "Review every change",
    agent: "Review agent",
    question: "Review the open pull request for retrying failed image uploads.",
    context: "ENG-2844",
    seconds: 21,
    reasoning:
      "Read the diff, the issue and the upload tests. Ran the retry path against a timeout, a 500 and a 413.",
    answer:
      "The retry loop works, but it retries a 413 too, so a file that is too large fails three times before the user hears.",
    card: {
      title: "ENG-2844 Retry failed image uploads",
      items: [
        {
          title: "Skip retries on 4xx responses",
          note: "uploads.ts:88",
          status: "todo",
        },
        {
          title: "Cap the backoff at 30 seconds",
          note: "retry.ts:14",
          status: "todo",
        },
        {
          title: "Tests cover the timeout path",
          note: "Passing",
          status: "done",
        },
      ],
    },
    closing: "I left both comments on the pull request.",
  },
  {
    caption: "Find your way around the code",
    agent: "Tracklane Agent",
    model: "Kestrel 4.5",
    question: "Where does notification grouping happen, and who knows it best?",
    context: "web-app",
    seconds: 11,
    reasoning:
      "Searched the repository for the notification types, followed the callers to the digest job, and read the last six changes to it.",
    answer:
      "Grouping happens in the digest job, before anything is sent. It collects events for ten minutes, then keeps one entry per issue. Yann Okafor wrote most of it.",
    files: ["jobs/digest.ts", "notify/group.ts", "notify/deliver.ts"],
    card: {
      title: "Start here",
      items: [
        {
          title: "Collect events into a window",
          note: "digest.ts:41",
          status: "todo",
        },
        {
          title: "Keep one entry per issue",
          note: "group.ts:17",
          status: "todo",
        },
        {
          title: "Pick email, push or inbox",
          note: "deliver.ts:63",
          status: "todo",
        },
      ],
    },
    closing: "To change what counts as one group, edit group.ts and its tests.",
  },
  {
    caption: "Turn a thread into a plan",
    agent: "Tracklane Agent",
    model: "Kestrel 4.5",
    question:
      "Draft the requirements for offline receipts from this thread and split them into issues.",
    context: "Offline receipts",
    seconds: 26,
    reasoning:
      "Read the 48 messages in the thread, the two support tickets linked from it and the current sync design.",
    answer:
      "I wrote a one-page draft. The thread agrees on three requirements and leaves one open: how long a till may stay offline.",
    card: {
      title: "PAY-418 Offline receipts",
      items: [
        {
          id: "PAY-431",
          title: "Close a sale with no network",
          note: "Large",
          status: "todo",
        },
        {
          id: "PAY-432",
          title: "Keep one number per receipt",
          note: "Medium",
          status: "todo",
        },
        {
          id: "PAY-433",
          title: "Send the queue in order",
          note: "Medium",
          status: "backlog",
        },
      ],
    },
    closing: "The open question is at the top of the draft, assigned to you.",
  },
  {
    caption: "Fix a bug end to end",
    agent: "Tracklane Code",
    question: "Fix the tooltip that covers the card under it.",
    context: "ENG-2719",
    seconds: 94,
    reasoning:
      "Reproduced the overlap at 1280 pixels. The tooltip kept its first position after the board scrolled, so I moved the measurement into the scroll handler.",
    answer:
      "Fixed. The tooltip now measures its card each time the board scrolls, and it flips above when there is no room below.",
    tool: {
      label: "Running the board tests",
      seconds: 5,
      detail: "board/tooltip.test.ts: 14 passed",
    },
    card: {
      title: "Pull request 1882",
      items: [
        {
          title: "Measure on scroll",
          note: "+18 −6",
          status: "done",
        },
        {
          title: "Test the flip near the edge",
          note: "+31",
          status: "done",
        },
        { title: "Preview is ready", note: "Needs review", status: "review" },
      ],
    },
    closing:
      "Adrien is the reviewer. I will answer comments on the pull request.",
  },
];

/** What the pictures on the page show. */
export const properties: {
  status: Status;
  label: string;
  owner: string;
  agent: string;
}[] = [
  {
    status: "progress",
    label: "In Progress",
    owner: "Yann Okafor",
    agent: "Tracklane Code",
  },
  {
    status: "review",
    label: "In Review",
    owner: "Adrien Lopez",
    agent: "Review agent",
  },
  { status: "done", label: "Done", owner: "Karri Holm", agent: "Foundry" },
];

export const activity: {
  who: string;
  did: string;
  what: string;
  to?: string;
  when: string;
  status?: Status;
}[] = [
  {
    who: "Adrien Lopez",
    did: "delegated to",
    what: "Tracklane Code",
    when: "5 min ago",
  },
  {
    who: "Tracklane Code",
    did: "moved from",
    what: "Triage",
    to: "In Progress",
    when: "4 min ago",
    status: "progress",
  },
  {
    who: "Tracklane Code",
    did: "linked",
    what: "Restore user presence",
    when: "3 min ago",
  },
  {
    who: "Tracklane Code",
    did: "moved from",
    what: "In Progress",
    to: "In Review",
    when: "1 min ago",
    status: "review",
  },
];

export const assigned = [
  { id: "ENG-2719", title: "Fix tooltip overlap on hover cards", urgent: true },
  { id: "ENG-2730", title: "Align spacing in the mobile drawer" },
  { id: "ENG-2738", title: "Handle empty rows in bulk delete" },
  { id: "ENG-2741", title: "Keep the scroll position after a filter" },
];

/** Agents other companies build on the API. */
export const directory: Point[] = [
  {
    icon: Telescope,
    title: "Scout",
    text: "Reads the code behind an issue and estimates the work",
  },
  {
    icon: Siren,
    title: "Flare",
    text: "Finds the cause of an alert and opens the fix",
  },
  {
    icon: NotebookPen,
    title: "Draftsman",
    text: "Writes requirements and asks about the gaps",
  },
  {
    icon: MessageCircleQuestionMark,
    title: "Lookout",
    text: "Answers support questions from your open issues",
  },
  {
    icon: FlaskConical,
    title: "Foundry",
    text: "Writes tests for a change before you review it",
  },
  {
    icon: Split,
    title: "Relay",
    text: "Splits large issues and hands out the parts",
  },
];
