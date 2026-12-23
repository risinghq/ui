// The demo workspace: one team's members, projects, cycles and issues. Dates
// are ISO days, so no time zone shifts them.

export const BASE = "/tracklane/app";
/** The day the demo is set on. */
export const TODAY = "2026-12-23";

export type Status = "backlog" | "todo" | "progress" | "review" | "done";
export type Priority = "urgent" | "high" | "medium" | "low" | "none";

export const STATUSES: { value: Status; label: string }[] = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "progress", label: "In Progress" },
  { value: "review", label: "In Review" },
  { value: "done", label: "Done" },
];

export const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
  { value: "none", label: "No priority" },
];

export type Member = { id: string; name: string; role: string };

export const MEMBERS: Member[] = [
  { id: "ines", name: "Ines Duarte", role: "Engineering lead" },
  { id: "tomas", name: "Tomas Reyes", role: "Backend" },
  { id: "mara", name: "Mara Kovac", role: "Design" },
  { id: "jun", name: "Jun Park", role: "Mobile" },
  { id: "ada", name: "Ada Mensah", role: "Backend" },
  { id: "leo", name: "Leo Hart", role: "Support" },
];

/** The member the demo is signed in as. */
export const ME = "ines";

export const LABELS = ["Bug", "Feature", "Improvement", "Docs"] as const;
export type Label = (typeof LABELS)[number];

export type Project = {
  slug: string;
  name: string;
  summary: string;
  lead: string;
  status: "planned" | "progress" | "done";
  start: string;
  target: string;
  /** A chart colour token for its bar and icon. */
  color: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "offline-receipts",
    name: "Offline receipts",
    summary: "Print and send a receipt when the connection drops.",
    lead: "ines",
    status: "progress",
    start: "2026-09-14",
    target: "2026-11-30",
    color: "var(--chart-1)",
  },
  {
    slug: "refund-flow",
    name: "Refund flow",
    summary: "Refund a sale from the till in three taps, in part or in full.",
    lead: "tomas",
    status: "progress",
    start: "2026-11-02",
    target: "2027-01-29",
    color: "var(--chart-2)",
  },
  {
    slug: "card-reader",
    name: "Card reader v2",
    summary: "Pair the new reader over Bluetooth and take tap payments.",
    lead: "jun",
    status: "progress",
    start: "2026-12-01",
    target: "2027-03-12",
    color: "var(--chart-3)",
  },
  {
    slug: "tax-reports",
    name: "Tax reports",
    summary: "Monthly and yearly sales tax reports an accountant can file.",
    lead: "ada",
    status: "planned",
    start: "2027-01-18",
    target: "2027-04-30",
    color: "var(--chart-4)",
  },
  {
    slug: "receipt-design",
    name: "Receipt design",
    summary: "One receipt layout for paper, email and the customer's phone.",
    lead: "mara",
    status: "done",
    start: "2026-08-03",
    target: "2026-10-16",
    color: "var(--chart-5)",
  },
];

export type Cycle = { number: number; start: string; end: string };

export const CYCLES: Cycle[] = [
  { number: 40, start: "2026-11-16", end: "2026-11-29" },
  { number: 41, start: "2026-11-30", end: "2026-12-13" },
  { number: 42, start: "2026-12-14", end: "2026-12-27" },
  { number: 43, start: "2026-12-28", end: "2027-01-10" },
];

export type Comment = { by: string; on: string; text: string };

export type Issue = {
  id: string;
  title: string;
  status: Status;
  priority: Priority;
  assignee?: string;
  labels: Label[];
  project?: string;
  cycle?: number;
  created: string;
  updated: string;
  description: string;
  comments: Comment[];
};

type Seed = [
  title: string,
  status: Status,
  priority: Priority,
  assignee: string | undefined,
  labels: Label[],
  project: string | undefined,
  cycle: number | undefined,
  created: string,
  updated: string,
];

const SEEDS: Seed[] = [
  [
    "Queue sales locally when the network drops",
    "done",
    "urgent",
    "tomas",
    ["Feature"],
    "offline-receipts",
    40,
    "2026-09-15",
    "2026-11-27",
  ],
  [
    "Survive an app restart with sales in the queue",
    "done",
    "high",
    "ada",
    ["Feature"],
    "offline-receipts",
    41,
    "2026-09-18",
    "2026-12-09",
  ],
  [
    "Give each receipt a number that never changes",
    "review",
    "high",
    "tomas",
    ["Feature"],
    "offline-receipts",
    42,
    "2026-09-22",
    "2026-12-22",
  ],
  [
    "Show the offline banner on the till",
    "done",
    "medium",
    "mara",
    ["Improvement"],
    "offline-receipts",
    41,
    "2026-10-01",
    "2026-12-04",
  ],
  [
    "Receipt total differs from the stored total after reconnect",
    "progress",
    "urgent",
    "ines",
    ["Bug"],
    "offline-receipts",
    42,
    "2026-12-15",
    "2026-12-23",
  ],
  [
    "Retry queued receipts with backoff",
    "progress",
    "medium",
    "ada",
    ["Improvement"],
    "offline-receipts",
    42,
    "2026-10-12",
    "2026-12-21",
  ],
  [
    "Document the offline queue for support",
    "todo",
    "low",
    "leo",
    ["Docs"],
    "offline-receipts",
    43,
    "2026-11-03",
    "2026-12-18",
  ],
  [
    "Refund a whole sale from its receipt",
    "review",
    "high",
    "tomas",
    ["Feature"],
    "refund-flow",
    42,
    "2026-11-04",
    "2026-12-22",
  ],
  [
    "Refund part of a sale by line",
    "progress",
    "high",
    "ines",
    ["Feature"],
    "refund-flow",
    42,
    "2026-11-06",
    "2026-12-23",
  ],
  [
    "Ask for a manager PIN above the refund limit",
    "todo",
    "medium",
    "ada",
    ["Feature"],
    "refund-flow",
    43,
    "2026-11-10",
    "2026-12-16",
  ],
  [
    "Refund button stays enabled after a refund",
    "todo",
    "high",
    "jun",
    ["Bug"],
    "refund-flow",
    42,
    "2026-12-17",
    "2026-12-20",
  ],
  [
    "Design the refund sheet",
    "done",
    "medium",
    "mara",
    ["Feature"],
    "refund-flow",
    41,
    "2026-11-05",
    "2026-12-02",
  ],
  [
    "Print a refund slip",
    "backlog",
    "low",
    undefined,
    ["Feature"],
    "refund-flow",
    undefined,
    "2026-11-12",
    "2026-11-12",
  ],
  [
    "Pair the reader over Bluetooth",
    "progress",
    "high",
    "jun",
    ["Feature"],
    "card-reader",
    42,
    "2026-12-02",
    "2026-12-22",
  ],
  [
    "Take a tap payment on the new reader",
    "todo",
    "high",
    "jun",
    ["Feature"],
    "card-reader",
    43,
    "2026-12-02",
    "2026-12-15",
  ],
  [
    "Reader drops the pairing after sleep",
    "todo",
    "urgent",
    "tomas",
    ["Bug"],
    "card-reader",
    42,
    "2026-12-19",
    "2026-12-22",
  ],
  [
    "Firmware update screen",
    "backlog",
    "medium",
    "mara",
    ["Feature"],
    "card-reader",
    undefined,
    "2026-12-04",
    "2026-12-04",
  ],
  [
    "Reader battery level in the header",
    "backlog",
    "low",
    undefined,
    ["Improvement"],
    "card-reader",
    undefined,
    "2026-12-08",
    "2026-12-08",
  ],
  [
    "Monthly sales tax report",
    "backlog",
    "medium",
    "ada",
    ["Feature"],
    "tax-reports",
    undefined,
    "2026-12-10",
    "2026-12-10",
  ],
  [
    "Export a report as CSV",
    "backlog",
    "low",
    undefined,
    ["Feature"],
    "tax-reports",
    undefined,
    "2026-12-11",
    "2026-12-11",
  ],
  [
    "Pick the accounting formats to support",
    "todo",
    "medium",
    "leo",
    ["Docs"],
    "tax-reports",
    43,
    "2026-12-11",
    "2026-12-17",
  ],
  [
    "One receipt layout for paper and email",
    "done",
    "high",
    "mara",
    ["Feature"],
    "receipt-design",
    undefined,
    "2026-08-04",
    "2026-10-09",
  ],
  [
    "Receipt on the customer's phone by QR code",
    "done",
    "medium",
    "jun",
    ["Feature"],
    "receipt-design",
    undefined,
    "2026-08-11",
    "2026-10-14",
  ],
  [
    "Logo prints blurry on 58 mm paper",
    "done",
    "low",
    "mara",
    ["Bug"],
    "receipt-design",
    undefined,
    "2026-09-02",
    "2026-10-15",
  ],
  [
    "Till freezes when the printer runs out of paper",
    "progress",
    "urgent",
    "ada",
    ["Bug"],
    undefined,
    42,
    "2026-12-18",
    "2026-12-23",
  ],
  [
    "Search past sales by card's last four digits",
    "todo",
    "medium",
    "tomas",
    ["Feature"],
    undefined,
    43,
    "2026-12-01",
    "2026-12-14",
  ],
  [
    "Shift report shows the wrong cashier",
    "review",
    "medium",
    "ines",
    ["Bug"],
    undefined,
    42,
    "2026-12-12",
    "2026-12-21",
  ],
  [
    "Speed up the first load of the till",
    "backlog",
    "medium",
    undefined,
    ["Improvement"],
    undefined,
    undefined,
    "2026-11-20",
    "2026-11-20",
  ],
  [
    "Explain the keyboard shortcuts on the till",
    "backlog",
    "low",
    "leo",
    ["Docs"],
    undefined,
    undefined,
    "2026-11-25",
    "2026-11-25",
  ],
  [
    "Dark mode for the till",
    "backlog",
    "none",
    undefined,
    ["Improvement"],
    undefined,
    undefined,
    "2026-10-30",
    "2026-10-30",
  ],
];

const DESCRIPTIONS: Partial<Record<Label, string>> = {
  Bug: "Seen in the field by two shops this week. Steps and logs are in the support thread; it reproduces on the test till with the network off.",
  Feature:
    "Done when a cashier can do this on the till without help, and the sale, the receipt and the stored total agree.",
  Improvement:
    "Small change, no new screens. Measure before and after on the slowest till we support.",
  Docs: "Write it for support first: what the cashier sees, what to tell them, and when to escalate.",
};

const REPLIES = [
  "I can take this after the queue work lands.",
  "Repro steps are in the thread. It happens on every till with an old printer.",
  "Pushed a first pass behind a flag; looking for a review.",
  "Moved this into the cycle so it ships with the rest of the project.",
];

export const ISSUES: Issue[] = SEEDS.map((seed, index) => {
  const [
    title,
    status,
    priority,
    assignee,
    labels,
    project,
    cycle,
    created,
    updated,
  ] = seed;
  const by = MEMBERS[(index * 5 + 1) % MEMBERS.length]!.id;
  return {
    id: `PAY-${101 + index}`,
    title,
    status,
    priority,
    assignee,
    labels,
    project,
    cycle,
    created,
    updated,
    description: DESCRIPTIONS[labels[0]!] ?? "",
    comments:
      updated === created
        ? []
        : [{ by, on: updated, text: REPLIES[index % REPLIES.length]! }],
  };
});

export const member = (id: string | undefined) =>
  MEMBERS.find((m) => m.id === id);
export const project = (slug: string | undefined) =>
  PROJECTS.find((p) => p.slug === slug);
export const statusLabel = (value: Status) =>
  STATUSES.find((s) => s.value === value)!.label;
export const priorityLabel = (value: Priority) =>
  PRIORITIES.find((p) => p.value === value)!.label;

/** The cycle that holds TODAY. */
export const CURRENT_CYCLE = CYCLES.find(
  (c) => c.start <= TODAY && TODAY <= c.end,
)!;

export const href = {
  home: `${BASE}/`,
  issues: `${BASE}/issues/`,
  board: `${BASE}/board/`,
  roadmap: `${BASE}/roadmap/`,
  cycles: `${BASE}/cycles/`,
  issue: (id: string) => `${BASE}/issues/${id}/`,
  project: (slug: string) => `${BASE}/projects/${slug}/`,
  cycle: (n: number) => `${BASE}/cycles/${n}/`,
};
