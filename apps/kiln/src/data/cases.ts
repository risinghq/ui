import type { IconNode } from "@risinghq/ui/icon";
import {
  Building2,
  Feather,
  SquareTerminal,
  Telescope,
  TreePine,
  Users,
  Waves,
  Wind,
} from "lucide";

export type Result = { title: string; body: string; host: string };

export type UseCase = {
  value: string;
  label: string;
  icon: IconNode;
  summary: string;
  query: string;
  /** What the run found, by kind of page. */
  rows: [string, number][];
  results: Result[];
  customer: { name: string; icon: IconNode; line: string };
};

/** What teams build on Kiln, each with the run it starts. */
export const cases: UseCase[] = [
  {
    value: "research",
    label: "Research a market",
    icon: Telescope,
    summary: "Pull papers, news, filings and trends into one brief.",
    query: "Heat pump market",
    rows: [
      ["Company filings", 214],
      ["News articles", 1832],
      ["Search trends", 96],
      ["Research reports", 156],
      ["Industry data", 423],
    ],
    results: [
      {
        title: "Heat pump sales by region",
        body: "Quarterly shipments, with the share each installer holds.",
        host: "energy.example.org",
      },
      {
        title: "Northwind Heating annual report",
        body: "Revenue, supply risk and planned plants for the next two years.",
        host: "filings.example.com",
      },
      {
        title: "Grid costs and home heating",
        body: "What a kilowatt hour costs across 40 cities.",
        host: "data.example.net",
      },
    ],
    customer: {
      name: "Northfold",
      icon: Wind,
      line: "runs its weekly market briefs on Kiln's search and scrape.",
    },
  },
  {
    value: "leads",
    label: "Build a lead list",
    icon: Users,
    summary: "Find people by role, enrich the company, check the email.",
    query: "Plant managers in Lisbon",
    rows: [
      ["Company sites", 318],
      ["Team pages", 944],
      ["Job posts", 173],
      ["Press mentions", 88],
      ["Verified emails", 261],
    ],
    results: [
      {
        title: "Inês Duarte, Plant manager",
        body: "Leads two sites and spoke about kiln safety in May.",
        host: "team.example.com",
      },
      {
        title: "Atlantic Ceramics is hiring",
        body: "A maintenance lead and three line operators in Setúbal.",
        host: "jobs.example.org",
      },
      {
        title: "New plant opens in Aveiro",
        body: "The company doubles its floor space and adds a night shift.",
        host: "news.example.net",
      },
    ],
    customer: {
      name: "Brightwater",
      icon: Waves,
      line: "fills its CRM from 40,000 company pages a week.",
    },
  },
  {
    value: "profile",
    label: "Profile a company",
    icon: Building2,
    summary: "Give your agent a domain and get what the company does.",
    query: "atlantic-ceramics.example",
    rows: [
      ["Pages mapped", 412],
      ["Products", 57],
      ["People", 23],
      ["Locations", 4],
      ["Open roles", 11],
    ],
    results: [
      {
        title: "What the company makes",
        body: "Floor tiles, glazes and custom runs for architects.",
        host: "atlantic-ceramics.example",
      },
      {
        title: "Where it sells",
        body: "Eleven countries, through 160 resellers.",
        host: "resellers.example.com",
      },
      {
        title: "Who runs it",
        body: "A founder, a finance lead and five directors.",
        host: "team.example.com",
      },
    ],
    customer: {
      name: "Larchline",
      icon: TreePine,
      line: "scores suppliers from the profile Kiln returns.",
    },
  },
  {
    value: "code",
    label: "Ship with a coding agent",
    icon: SquareTerminal,
    summary: "Your agent reads current docs, packages and issues first.",
    query: "Migrate to the new router",
    rows: [
      ["Docs pages", 186],
      ["Changelogs", 24],
      ["Open issues", 73],
      ["Packages", 12],
      ["Code samples", 340],
    ],
    results: [
      {
        title: "Upgrade guide",
        body: "Rename the config key first, then run the codemod.",
        host: "docs.example.com",
      },
      {
        title: "Issue 4182: nested routes",
        body: "Fixed in the last patch. Pin the version until you test it.",
        host: "issues.example.org",
      },
      {
        title: "Changelog, version 5.2",
        body: "Route loaders now stream. Two options were removed.",
        host: "changes.example.net",
      },
    ],
    customer: {
      name: "Quillmate",
      icon: Feather,
      line: "keeps its editor's agent on this week's docs.",
    },
  },
];
