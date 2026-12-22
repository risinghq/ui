import type { ComparisonGroup } from "@risinghq/ui/solid/comparison";

export type PlanId =
  | "free"
  | "hobby"
  | "standard"
  | "growth"
  | "scale"
  | "enterprise";

export type Plan = {
  id: PlanId;
  name: string;
  /** Credits a month; null means a custom amount. */
  credits: number | null;
  /** The monthly price billed yearly, or the only one. */
  yearly: number | "Custom";
  monthly?: number;
  summary: string;
  features: string[];
  /** Enterprise talks to sales; every other plan signs up. */
  cta: "start" | "sales";
};

export const plans: Plan[] = [
  {
    id: "free",
    name: "Free",
    credits: 1_000,
    yearly: 0,
    summary: "A one-time grant to try every endpoint.",
    features: [
      "1,000 credits, once",
      "2 concurrent requests",
      "Search, scrape, map and crawl",
      "Low rate limits",
    ],
    cta: "start",
  },
  {
    id: "hobby",
    name: "Hobby",
    credits: 15_000,
    yearly: 16,
    monthly: 19,
    summary: "Side projects and small agents.",
    features: [
      "15,000 credits a month",
      "5 concurrent requests",
      "Basic support",
      "$9 for each extra 3,000 credits",
    ],
    cta: "start",
  },
  {
    id: "standard",
    name: "Standard",
    credits: 100_000,
    yearly: 83,
    monthly: 99,
    summary: "Teams shipping agents to users.",
    features: [
      "100,000 credits a month",
      "50 concurrent requests",
      "Standard support",
      "$47 for each extra 35,000 credits",
    ],
    cta: "start",
  },
  {
    id: "growth",
    name: "Growth",
    credits: 500_000,
    yearly: 333,
    monthly: 399,
    summary: "High-volume pipelines.",
    features: [
      "500,000 credits a month",
      "100 concurrent requests",
      "Priority support",
      "$177 for each extra 175,000 credits",
    ],
    cta: "start",
  },
  {
    id: "scale",
    name: "Scale",
    credits: 1_000_000,
    yearly: 599,
    monthly: 749,
    summary: "A million credits and room to burst.",
    features: [
      "1,000,000 credits a month",
      "150 concurrent requests",
      "Priority support",
      "Volume discounts on extra credits",
    ],
    cta: "start",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    credits: null,
    yearly: "Custom",
    summary: "Custom volume, terms and security review.",
    features: [
      "Custom credit volume",
      "Custom concurrency",
      "Zero data retention",
      "SSO and a named engineer",
    ],
    cta: "sales",
  },
];

/** The four plans in the main columns; Scale and Enterprise sit below. */
export const mainPlans = plans.slice(0, 4);
export const scalePlans = plans.slice(4);

/** Where the credit slider can stop, and the plan each stop picks. */
export const stops: { credits: number | null; plan: PlanId }[] = plans.map(
  (plan) => ({ credits: plan.credits, plan: plan.id }),
);

export const creditCosts = [
  { label: "Scrape a page", credits: "1 credit" },
  { label: "Crawl a page", credits: "1 credit" },
  { label: "Map a site", credits: "1 credit" },
  { label: "Search, 10 results", credits: "2 credits" },
  { label: "Archive lookup", credits: "1 credit" },
  { label: "Parse a PDF, per page", credits: "1 credit" },
  { label: "Enhanced mode, per page", credits: "+4 credits" },
  { label: "JSON extraction", credits: "+4 credits" },
];

const yes = true;
const no = false;

export const comparison: ComparisonGroup[] = [
  {
    title: "Limits",
    rows: [
      {
        label: "Credits",
        about: "One credit scrapes one page.",
        cells: ["1,000 once", "15,000/mo", "100,000/mo", "500,000/mo"],
      },
      {
        label: "Concurrent requests",
        about: "Requests Kiln runs at the same time for your team.",
        cells: ["2", "5", "50", "100"],
      },
      { label: "Extra credits", cells: [no, yes, yes, yes] },
      {
        label: "Crawl depth",
        cells: ["2 levels", "Unlimited", "Unlimited", "Unlimited"],
      },
    ],
  },
  {
    title: "Team",
    rows: [
      { label: "Members", cells: ["1", "1", "5", "Unlimited"] },
      { label: "API keys", cells: ["1", "3", "Unlimited", "Unlimited"] },
      { label: "Usage dashboard", cells: yes },
    ],
  },
  {
    title: "Support",
    rows: [
      { label: "Community", cells: yes },
      { label: "Email support", cells: [no, yes, yes, yes] },
      { label: "Priority support", cells: [no, no, no, yes] },
    ],
  },
  {
    title: "Billing",
    rows: [
      { label: "Monthly billing", cells: [no, yes, yes, yes] },
      {
        label: "Yearly discount",
        about: "About two months free when billed yearly.",
        cells: [no, yes, yes, yes],
      },
      { label: "Invoices", cells: [no, no, yes, yes] },
    ],
  },
  {
    title: "Security",
    rows: [
      { label: "SOC 2 Type II", cells: yes },
      { label: "Zero data retention", cells: [no, no, no, "On request"] },
      { label: "SSO", cells: [no, no, no, yes] },
    ],
  },
];
