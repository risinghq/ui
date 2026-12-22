export type Status = "backlog" | "todo" | "progress" | "done";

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
  question: string;
  context: string;
  seconds: number;
  reasoning: string;
  answer: string;
  card: { title: string; summary?: string; items: CardItem[] };
  closing: string;
};

export const scenes: Scene[] = [
  {
    caption: "Identify urgent tasks",
    agent: "Tracklane Agent",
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
];

export const tiles = {
  mention: ["Tracklane Agent", "Charlie Moss", "Charlotte Ito"],
  activity: [
    {
      who: "Adrien Lopez",
      did: "delegated",
      what: "to Tracklane Agent",
      when: "5 min ago",
    },
    {
      who: "Tracklane Agent",
      did: "moved",
      what: "from Triage to In Progress",
      when: "4 min ago",
    },
    {
      who: "Tracklane Agent",
      did: "linked",
      what: "Restore user presence",
      when: "3 min ago",
    },
    {
      who: "Review agent",
      did: "moved",
      what: "from In Progress to In Review",
      when: "1 min ago",
    },
  ],
  batch: [
    { id: "MOB-1301", title: "Crash when a photo is over 20 MB" },
    { id: "MOB-1306", title: "Push opens the wrong project" },
    { id: "MOB-1310", title: "Dark mode loses the cycle colour" },
    { id: "MOB-1312", title: "Search drops the last letter" },
  ],
};

export const builtIn = [
  {
    name: "Tracklane Agent",
    about:
      "Works inside your product context. Reads feedback and drafts projects, issues and documents.",
  },
  {
    name: "Triage Intelligence",
    about:
      "Suggests a team, labels, an owner and duplicates for every new issue.",
  },
  {
    name: "Review agent",
    about:
      "Reads each pull request against its issue and leaves comments where they differ.",
  },
];
