import { to } from "./site.ts";

export type Job = {
  slug: string;
  title: string;
  team: string;
  location: string;
  summary: string;
  duties: string[];
  wants: string[];
};

const sf = "San Francisco, CA";
const hubs = "San Francisco HQ; Toronto Hub";

export const jobs: Job[] = [
  {
    slug: "forward-deployed-engineer",
    title: "Forward Deployed Engineer",
    team: "Deployment",
    location: sf,
    summary:
      "Sit with our largest customers and get their agents reading the web in production.",
    duties: [
      "Scope a customer's data needs and ship the first working pipeline in a week.",
      "Turn what each rollout teaches into changes to the API and the docs.",
      "Own the technical relationship after launch.",
    ],
    wants: [
      "You have shipped production code in Python or TypeScript.",
      "You like customers and can explain a trade-off to one.",
    ],
  },
  {
    slug: "revenue-operations-lead",
    title: "Revenue Operations Lead",
    team: "Deployment",
    location: sf,
    summary:
      "Build the systems that turn usage into a forecast the whole company trusts.",
    duties: [
      "Own the CRM, the billing data and the reports built on them.",
      "Model credit usage against plan limits and flag accounts early.",
    ],
    wants: ["You have run revenue operations at a usage-priced company."],
  },
  {
    slug: "technical-bdr",
    title: "Technical BDR",
    team: "Deployment",
    location: sf,
    summary:
      "Find the teams whose agents need the web, and show them a scrape that works.",
    duties: [
      "Research accounts and write to engineers in their own terms.",
      "Run first calls with a live demo of their own pages.",
    ],
    wants: ["You can read an API reference and build a small script."],
  },
  {
    slug: "founding-security-engineer",
    title: "Founding Security Engineer",
    team: "Engineering",
    location: hubs,
    summary:
      "Own security for a fleet of browsers that load untrusted pages all day.",
    duties: [
      "Harden the browser sandbox and the network around it.",
      "Lead audits and answer customer security reviews.",
    ],
    wants: ["You have secured multi-tenant infrastructure at scale."],
  },
  {
    slug: "research-engineer-evals",
    title: "Research Engineer, Evals",
    team: "Engineering",
    location: hubs,
    summary:
      "Measure how well agents answer with Kiln, and make the number go up.",
    duties: [
      "Build eval sets from real agent tasks.",
      "Run them on every release and publish what changed.",
    ],
    wants: ["You have built evaluation pipelines for language models."],
  },
  {
    slug: "creator-program-manager",
    title: "Creator Program Manager",
    team: "Growth",
    location: hubs,
    summary:
      "Work with the developers who teach others to build agents, and help them teach with Kiln.",
    duties: [
      "Run the creator program from outreach to published work.",
      "Measure which work brings builders who stay.",
    ],
    wants: ["You know the developer video and newsletter world well."],
  },
  {
    slug: "commercial-counsel",
    title: "Commercial Counsel",
    team: "Legal",
    location: sf,
    summary: "Negotiate the contracts behind our largest deals.",
    duties: [
      "Own enterprise agreements, data terms and partner contracts.",
      "Build templates that let sales close without waiting on legal.",
    ],
    wants: ["You have five or more years of commercial practice."],
  },
  {
    slug: "legal-engineer",
    title: "Legal Engineer",
    team: "Legal",
    location: sf,
    summary:
      "Build the tools that let a small legal team serve a fast company.",
    duties: [
      "Automate contract review with agents that cite their sources.",
      "Keep the data provider agreements machine-readable.",
    ],
    wants: ["You can write code and have worked alongside lawyers."],
  },
  {
    slug: "ai-enablement-lead",
    title: "AI Enablement Lead",
    team: "Operations",
    location: sf,
    summary: "Help every team at Kiln do more of its work with agents.",
    duties: [
      "Find the repetitive work in each team and build the agent that does it.",
      "Teach the company what works and what does not.",
    ],
    wants: ["You have shipped internal tools that people chose to use."],
  },
  {
    slug: "partnerships-manager-archive",
    title: "Partnerships Manager, Archive",
    team: "Partnerships",
    location: hubs,
    summary:
      "Bring data providers into the Archive and make sure they get paid when agents use their data.",
    duties: [
      "Source and sign providers of filings, records and research.",
      "Shape the terms that credit and pay each provider.",
    ],
    wants: ["You have closed data licensing or marketplace deals."],
  },
];

export const teams = [...new Set(jobs.map((job) => job.team))];

export const jobHref = (job: Job) => to(`/careers/${job.slug}/`);
