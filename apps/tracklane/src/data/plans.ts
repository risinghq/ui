import type { ComparisonGroup } from "@risinghq/ui/solid/comparison";

export const href = {
  home: "/tracklane/",
  pricing: "/tracklane/pricing/",
  login: "/tracklane/login/",
  loginEmail: "/tracklane/login/email/",
  signup: "/tracklane/signup/",
  signupEmail: "/tracklane/signup/email/",
  agents: "/tracklane/agents/",
  app: "/tracklane/app/",
};

export type PlanId = "free" | "basic" | "business" | "enterprise";

export type Plan = {
  id: PlanId;
  name: string;
  /** The yearly price, or the only one. */
  price: number | "Custom";
  monthly?: number;
  period?: string;
  /** Shown under the price when the plan has no billing switch. */
  note?: string;
  features: string[];
  cta: "start" | "sales" | "both";
};

export const plans: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    note: "Free for everyone",
    features: [
      "Unlimited members",
      "2 teams",
      "250 issues",
      "Agent platform",
      "Tracklane Agent",
      "Automations",
    ],
    cta: "start",
  },
  {
    id: "basic",
    name: "Basic",
    price: 10,
    monthly: 12,
    period: "per user/month",
    features: [
      "All Free features +",
      "5 teams",
      "Unlimited issues",
      "Unlimited file uploads",
      "Admin roles",
    ],
    cta: "start",
  },
  {
    id: "business",
    name: "Business",
    price: 16,
    monthly: 18,
    period: "per user/month",
    features: [
      "All Basic features +",
      "Unlimited teams",
      "Private teams and guests",
      "Triage Intelligence",
      "Code Intelligence",
      "Insights",
      "Asks",
      "Zendesk and Intercom integrations",
    ],
    cta: "both",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    note: "Annual billing only",
    features: [
      "All Business features +",
      "Invoice/PO billing",
      "SAML and SCIM",
      "Granular admin controls",
      "Enterprise-grade security",
      "Advanced org modeling",
      "Migration & onboarding support",
      "Priority support",
      "Account management",
    ],
    cta: "sales",
  },
];

const yes = true;
const no = false;
const usage = "Usage-based";

export const comparison: ComparisonGroup[] = [
  {
    rows: [
      {
        label: "Members",
        about: "A member can see the workspace and create and edit issues.",
        cells: "Unlimited",
      },
      {
        label: "File upload",
        about: "Counts every file uploaded to an issue or comment.",
        cells: ["10MB", "Unlimited", "Unlimited", "Unlimited"],
      },
      {
        label: "Issues",
        about: "Counts every issue that is not archived.",
        cells: ["250 issues", "Unlimited", "Unlimited", "Unlimited"],
      },
      {
        label: "Teams",
        about: "Teams split a workspace by the groups that do the work.",
        cells: ["2 teams", "5 teams", "Unlimited", "Unlimited"],
      },
    ],
  },
  {
    title: "Core",
    rows: [
      {
        label: "Issues, projects, cycles, initiatives",
        about: "Every core part of Tracklane.",
        cells: yes,
      },
      { label: "Documents", cells: yes },
      {
        label: "Customer requests",
        about: "Bring requests from customers into the issues they ask for.",
        cells: yes,
      },
      {
        label: "API and webhook access",
        about:
          "Read your data through the GraphQL API and hear of changes through webhooks.",
        cells: yes,
      },
      {
        label: "API rate limits",
        about: "Request and complexity limits for API keys and OAuth apps.",
        cells: [
          "Standard limits",
          "Standard limits",
          "2× standard",
          "5× standard",
        ],
      },
      {
        label: "Import and export",
        about: "Import issues with the CLI and export them as CSV.",
        cells: yes,
      },
      {
        label: "Triage",
        about: "An inbox for issues that other teams file.",
        cells: yes,
      },
      {
        label: "Pulse",
        about: "A feed of the updates and talks that matter to you.",
        cells: yes,
      },
      {
        label: "Issue sync",
        about: "Keep issues in step with Jira and GitHub, both ways.",
        cells: yes,
      },
      {
        label: "Issue SLAs",
        about: "Deadlines that start when an issue arrives.",
        cells: [no, no, yes, yes],
      },
      {
        label: "Triage responsibility",
        about: "A rota for who triages each week.",
        cells: [no, no, yes, yes],
      },
      {
        label: "Triage rules",
        about: "Send each new issue to the right team by rule.",
        cells: [no, no, yes, yes],
      },
      {
        label: "Releases",
        about: "Track which issues ship in each release.",
        cells: [no, no, "15 pipelines", "Unlimited"],
      },
      {
        label: "Sub-initiatives",
        about: "Split a large initiative into smaller ones.",
        cells: [no, no, no, yes],
      },
    ],
  },
  {
    title: "Code",
    rows: [
      { label: "Workbench", cells: yes },
      {
        label: "Cloud coding agent",
        about:
          "Let the agent write code and open pull requests. Uses AI credits.",
        cells: usage,
      },
      {
        label: "BYOK",
        about: "Bring your own model key and pay its provider directly.",
        cells: usage,
      },
      {
        label: "Code intelligence",
        about: "Give the agent the context of your codebase.",
        cells: [no, no, yes, yes],
      },
    ],
  },
  {
    title: "Reviews",
    rows: [
      { label: "Review queue", cells: yes },
      {
        label: "Guided reviews",
        about: "Walkthroughs that explain what a pull request changes.",
        cells: [no, yes, yes, yes],
      },
      { label: "Review agent", cells: usage },
    ],
  },
  {
    title: "AI and agent workflows",
    rows: [
      { label: "Agent platform", about: "Hand work to AI agents.", cells: yes },
      {
        label: "MCP access",
        about: "Let AI models and agents read and write your Tracklane data.",
        cells: yes,
      },
      {
        label: "Tracklane Agent",
        about:
          "An agent that works inside your product context: it reads feedback and drafts projects, issues and documents.",
        cells: yes,
      },
      { label: "Automations", cells: usage },
      {
        label: "Triage Intelligence",
        about: "AI help with routine triage.",
        cells: [no, no, yes, yes],
      },
    ],
  },
  {
    title: "Integrations",
    rows: [
      {
        label: "Integrations",
        about: "GitHub, Slack, Figma, Zapier and more.",
        cells: yes,
      },
      {
        label: "Microsoft Teams integration",
        about: "Turn a Teams thread into an issue.",
        cells: [yes, yes, yes, "Multiple tenants"],
      },
      {
        label: "Support integrations",
        about: "Zendesk, Intercom and Front.",
        cells: [no, no, yes, yes],
      },
      {
        label: "Salesforce integration",
        tag: "Add-on",
        about: "A paid add-on.",
        cells: [no, no, no, yes],
      },
    ],
  },
  {
    title: "Team management",
    rows: [
      {
        label: "Sub-teams",
        about: "Teams that share statuses, cycles and labels.",
        cells: [no, no, "1 level", "5 levels"],
      },
      { label: "Private teams", cells: [no, no, yes, yes] },
      {
        label: "Guest accounts",
        about: "Paid users who see only the teams you choose.",
        cells: [no, no, yes, yes],
      },
    ],
  },
  {
    title: "Analytics & Reporting",
    rows: [
      {
        label: "Progress reports",
        about: "Live progress of projects and cycles.",
        cells: yes,
      },
      {
        label: "Insights",
        about: "Charts and reports across all your workspace data.",
        cells: [no, no, yes, yes],
      },
      {
        label: "Dashboards",
        about: "Put insights together on one page.",
        cells: [no, no, no, yes],
      },
    ],
  },
  {
    title: "Asks",
    rows: [
      {
        label: "Slack intake",
        about: "File requests from Slack.",
        cells: [no, no, yes, yes],
      },
      {
        label: "Email intake",
        about: "File requests by email.",
        cells: [no, no, yes, yes],
      },
      {
        label: "Web forms",
        about: "Request pages whose forms file structured issues.",
        cells: [no, no, no, yes],
      },
      { label: "Multiple Slack workspaces", cells: [no, no, no, yes] },
      { label: "Private Slack channels", cells: [no, no, no, yes] },
      { label: "Per-channel configurations", cells: [no, no, no, yes] },
    ],
  },
  {
    title: "Security",
    rows: [
      {
        label: "SSO",
        about: "Single sign-on with Google Workspace.",
        cells: ["Google", "Google", "Google", "Google + SAML"],
      },
      {
        label: "Admin roles",
        about: "Choose who administers the workspace.",
        cells: yes,
      },
      {
        label: "Third-party app management",
        about: "Admins see and approve OAuth apps.",
        cells: [no, yes, yes, yes],
      },
      {
        label: "Team owners",
        about: "Permissions for team settings.",
        cells: [no, no, yes, yes],
      },
      {
        label: "Advanced authentication",
        about: "Limit which login methods work for the workspace.",
        cells: [no, no, yes, yes],
      },
      {
        label: "SCIM provisioning",
        about: "Add and remove users automatically with SCIM.",
        cells: [no, no, no, yes],
      },
      {
        label: "IP restrictions",
        about: "Allow access only from your network.",
        cells: [no, no, no, yes],
      },
      {
        label: "Domain claiming",
        about: "Stop unsanctioned workspaces on your domain.",
        cells: [no, no, no, yes],
      },
      {
        label: "Audit log",
        about: "A workspace audit log for admins.",
        cells: [no, no, no, yes],
      },
      {
        label: "HIPAA compliance",
        about: "Safeguards for protected health information.",
        cells: [no, no, no, yes],
      },
    ],
  },
  {
    title: "Support",
    rows: [
      {
        label: "Priority support",
        about: "Faster replies.",
        cells: [no, no, no, yes],
      },
      {
        label: "Account manager",
        about: "For accounts above 200 seats.",
        cells: [no, no, no, yes],
      },
      {
        label: "Custom terms",
        about: "For accounts above 200 seats.",
        cells: [no, no, no, yes],
      },
      {
        label: "Uptime SLA",
        about: "For accounts above 200 seats.",
        cells: [no, no, no, yes],
      },
    ],
  },
];
