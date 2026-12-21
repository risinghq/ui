export type Block =
  | { kind: "paragraph"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "list"; items: { lead: string; text: string }[] };

export type Note = { category: string; text: string };

export type Entry = {
  slug: string;
  date: string;
  title: string;
  summary: string;
  blocks: Block[];
  fixes?: Note[];
  improvements?: Note[];
};

export const changelog: Entry[] = [
  {
    slug: "the-place-where-your-team-builds",
    date: "2026-12-17",
    title: "The place where your team builds",
    summary:
      "Workbench, cloud agents, Review Agent, Insights and Documents bring feedback, planning, code and review into Tracklane.",
    blocks: [
      {
        kind: "paragraph",
        text: "This week we brought customer feedback, planning, coding agents and review together in Tracklane. Here is what shipped.",
      },
      { kind: "heading", text: "Workbench" },
      {
        kind: "paragraph",
        text: "A home for working with coding agents. Run local and cloud agents side by side, see which ones need you, and review their changes next to the conversation that made them.",
      },
      { kind: "heading", text: "Cloud agents" },
      {
        kind: "paragraph",
        text: "Turn an issue into a tested pull request. Start from Tracklane or from Slack, then review the change and try it in a live preview without leaving Workbench.",
      },
      { kind: "heading", text: "Review Agent" },
      {
        kind: "paragraph",
        text: "Review pull requests with the context of the issue, the customer requests behind it and past decisions. Write review criteria in plain language to catch missed requirements.",
      },
      { kind: "heading", text: "Insights (preview)" },
      {
        kind: "paragraph",
        text: "Find the problems customers raise again and again, then open the original conversations to see what sits behind each request.",
      },
      { kind: "heading", text: "Documents" },
      {
        kind: "paragraph",
        text: "Keep specs, plans and decisions next to the work they shape. Start with a private draft, nest pages, and choose who can read or edit.",
      },
    ],
    fixes: [
      {
        category: "Agent",
        text: "Agent conversations keep following new output after you send a message",
      },
      {
        category: "Boards",
        text: "Boards grouped by customer no longer jump to the top when a card changes column",
      },
      {
        category: "Calendar",
        text: "Out-of-office days from a synced calendar show on the right day",
      },
      {
        category: "Issues",
        text: "Sub-issues created by the agent inherit their parent's project",
      },
    ],
    improvements: [
      {
        category: "Reviews",
        text: "Pending and Drafts filters find comments you have not sent yet",
      },
      {
        category: "Projects",
        text: "Project views filter by the initiative's lead team",
      },
      {
        category: "Labels",
        text: "A label group can allow more than one label per issue",
      },
    ],
  },
  {
    slug: "documents",
    date: "2026-12-03",
    title: "Tracklane Documents",
    summary:
      "Write and share company knowledge next to your plans, projects and agents, and keep it current with automations.",
    blocks: [
      {
        kind: "paragraph",
        text: "Documents give your whole company one place to write and share knowledge, right beside the plans, projects and agents it informs.",
      },
      {
        kind: "list",
        items: [
          {
            lead: "Product context stays with the work.",
            text: "Write proposals, specs and technical decisions inside the project they belong to, with research in nested pages.",
          },
          {
            lead: "Company knowledge gets a home.",
            text: "Handbooks, wikis and onboarding guides sit together on the workspace home.",
          },
          {
            lead: "Easy to write, easy to share.",
            text: "Start privately, then invite people to view, comment or edit.",
          },
          {
            lead: "Documents stay current.",
            text: "Automations update plans, specs and summaries as the work changes.",
          },
        ],
      },
      { kind: "heading", text: "Automation dry runs" },
      {
        kind: "paragraph",
        text: "Check what an automation would do before it makes real changes, and refine its instructions until the dry run reads right.",
      },
      { kind: "heading", text: "Team-scoped connections" },
      {
        kind: "paragraph",
        text: "Limit an AI tool's connection to the teams it needs. The limit applies to reading and to making changes.",
      },
    ],
    fixes: [
      {
        category: "Editor",
        text: "Creating an issue from a draft keeps the draft when creation fails",
      },
      {
        category: "SCIM",
        text: "Role groups no longer remove existing roles before users are provisioned",
      },
    ],
  },
  {
    slug: "bring-your-own-key",
    date: "2026-11-12",
    title: "Bring your own key",
    summary:
      "Run Tracklane's cloud agents on your own model provider and its rates.",
    blocks: [
      {
        kind: "paragraph",
        text: "You can now bring your own key to Tracklane's cloud agents and use the credits and rates you already have with your model provider.",
      },
      {
        kind: "paragraph",
        text: "Connect any provider or gateway that speaks the common chat or responses APIs. Your provider bills model use directly; the agent's sandbox time uses Tracklane credits.",
      },
      {
        kind: "paragraph",
        text: "Workspace admins turn it on in Settings, under AI. It is available on every current plan.",
      },
    ],
    improvements: [
      { category: "Agent", text: "The agent can rename its current chat" },
      {
        category: "Settings",
        text: "The sidebar shows a badge when a personal account needs reconnecting",
      },
    ],
  },
  {
    slug: "reviews-on-mobile",
    date: "2026-11-04",
    title: "Reviews on mobile",
    summary:
      "Read diffs, leave comments and approve pull requests from the Tracklane app.",
    blocks: [
      {
        kind: "paragraph",
        text: "Reviews, the fast and focused way to read a pull request in Tracklane, now runs on iOS and Android.",
      },
      {
        kind: "list",
        items: [
          {
            lead: "Read the diff.",
            text: "Files fold to what changed, with syntax colour and word-level marks.",
          },
          {
            lead: "Comment on a line.",
            text: "Long-press a line to start a thread, or reply to one.",
          },
          {
            lead: "Approve or ask for changes.",
            text: "Finish the review from the bottom bar.",
          },
        ],
      },
      {
        kind: "paragraph",
        text: "Open the Reviews tab in the mobile app to start.",
      },
    ],
    fixes: [
      {
        category: "Reviews",
        text: "Multi-line selections highlight the whole range in diffs",
      },
    ],
  },
  {
    slug: "asks-from-slack-and-github",
    date: "2026-10-22",
    title: "Asks from Slack and GitHub",
    summary:
      "Start an automation from a Slack message or a GitHub event, share it as a template and pick its reasoning level.",
    blocks: [
      {
        kind: "paragraph",
        text: "Asks automate product work by answering changes in Tracklane and the tools around it. They now start from Slack and GitHub, save as templates, and take a reasoning level.",
      },
      { kind: "heading", text: "Slack and GitHub triggers" },
      {
        kind: "paragraph",
        text: "Answer product questions in a Slack channel, or draft a test plan when a pull request is labelled ready for testing.",
      },
      { kind: "heading", text: "Templates" },
      {
        kind: "paragraph",
        text: "Save an ask as a template so other teams can adapt it. Templates appear beside the built-in ones when someone creates an ask.",
      },
      { kind: "heading", text: "Reasoning levels" },
      {
        kind: "paragraph",
        text: "Choose Low, Medium or High per ask, or Auto to use the workspace default. Keep routine work fast and save deeper reasoning for harder tasks.",
      },
    ],
    fixes: [
      {
        category: "Merge queue",
        text: "Queued pull requests stay open when their linked issue is cancelled",
      },
      {
        category: "Templates",
        text: "Issues from a project template keep the template's status",
      },
    ],
    improvements: [
      { category: "Imports", text: "Imports can be scoped to chosen projects" },
    ],
  },
  {
    slug: "stacked-pull-requests",
    date: "2026-10-08",
    title: "Stacked pull requests",
    summary:
      "Split a large change into a stack of small pull requests and review each on its own.",
    blocks: [
      {
        kind: "paragraph",
        text: "Large changes are hard to review. Tracklane now shows stacked pull requests as one stack, so each step gets its own review and the stack lands in order.",
      },
      {
        kind: "list",
        items: [
          {
            lead: "See the whole stack.",
            text: "Each pull request shows where it sits and what is above and below it.",
          },
          {
            lead: "Review one step at a time.",
            text: "A diff shows only the changes of its own step.",
          },
          {
            lead: "Land in order.",
            text: "Merging the bottom step rebases the next one onto the main branch.",
          },
        ],
      },
    ],
  },
];

export const changelogHref = (slug?: string) =>
  slug ? `/tracklane/changelog/${slug}/` : "/tracklane/changelog/";

/** "December 17, 2026" for an ISO date, read in UTC so the day never shifts. */
export const longDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
