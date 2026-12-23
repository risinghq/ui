// The demo account: its regions, its pipelines and what they fetched. Times are
// ISO in UTC, so every reader sees the same page.

import type { FlowGraph, FlowNode, FlowPort } from "@risinghq/ui/flow";

export const BASE = "/kiln/app";

export const href = {
  home: `${BASE}/`,
  create: `${BASE}/new/`,
  runs: `${BASE}/runs/`,
  regions: `${BASE}/regions/`,
  /** A pipeline the reader made has no built page, so one page reads its id. */
  pipeline: (slug: string) =>
    PIPELINES.some((p) => p.slug === slug)
      ? `${BASE}/pipelines/${slug}/`
      : `${BASE}/pipelines/yours/?id=${encodeURIComponent(slug)}`,
};

export type Region = {
  id: string;
  city: string;
  zone: string;
  lat: number;
  lng: number;
  /** The median time to fetch a page, in milliseconds. */
  median: number;
  pages: number;
  state: "normal" | "slow";
};

export const REGIONS: Region[] = [
  {
    id: "iad",
    city: "Ashburn",
    zone: "America/New_York",
    lat: 39.04,
    lng: -77.49,
    median: 410,
    pages: 48210,
    state: "normal",
  },
  {
    id: "sfo",
    city: "San Francisco",
    zone: "America/Los_Angeles",
    lat: 37.77,
    lng: -122.42,
    median: 455,
    pages: 21874,
    state: "normal",
  },
  {
    id: "gru",
    city: "São Paulo",
    zone: "America/Sao_Paulo",
    lat: -23.55,
    lng: -46.63,
    median: 690,
    pages: 9032,
    state: "slow",
  },
  {
    id: "fra",
    city: "Frankfurt",
    zone: "Europe/Berlin",
    lat: 50.11,
    lng: 8.68,
    median: 380,
    pages: 37655,
    state: "normal",
  },
  {
    id: "sin",
    city: "Singapore",
    zone: "Asia/Singapore",
    lat: 1.35,
    lng: 103.82,
    median: 520,
    pages: 15490,
    state: "normal",
  },
  {
    id: "syd",
    city: "Sydney",
    zone: "Australia/Sydney",
    lat: -33.87,
    lng: 151.21,
    median: 610,
    pages: 6318,
    state: "normal",
  },
];

export const region = (id: string) => REGIONS.find((r) => r.id === id)!;

export type Kind =
  | "schedule"
  | "crawl"
  | "scrape"
  | "filter"
  | "extract"
  | "compare"
  | "send";

export type Field = {
  key: string;
  label: string;
  /** Options make the field a select; without them it is typed. */
  options?: string[];
  placeholder?: string;
  long?: boolean;
  required?: boolean;
};

type KindInfo = {
  label: string;
  fields: Field[];
  inputs?: FlowPort[];
  outputs?: FlowPort[];
  config: Record<string, string>;
  /** The line under the step's name on the canvas. */
  summary: (config: Record<string, string>) => string | undefined;
};

export const EVERY = ["15 minutes", "Hour", "Day", "Week"];
export const FORMATS = ["Markdown", "JSON", "HTML", "Screenshot"];
export const TARGETS = ["Webhook", "Email", "Slack", "S3 bucket"];

export const KINDS: Record<Kind, KindInfo> = {
  schedule: {
    label: "Schedule",
    fields: [{ key: "every", label: "Run every", options: EVERY }],
    inputs: [],
    config: { every: "Day" },
    summary: (c) => `Every ${c.every?.toLowerCase()}`,
  },
  crawl: {
    label: "Crawl",
    fields: [
      {
        key: "url",
        label: "Start at",
        placeholder: "https://example.com/docs",
        required: true,
      },
      { key: "limit", label: "Page limit", placeholder: "500" },
    ],
    config: { url: "", limit: "500" },
    summary: (c) => c.url?.replace(/^https?:\/\//, ""),
  },
  scrape: {
    label: "Scrape",
    fields: [{ key: "format", label: "Return pages as", options: FORMATS }],
    config: { format: "Markdown" },
    summary: (c) => `Pages as ${c.format}`,
  },
  filter: {
    label: "Filter",
    fields: [
      {
        key: "path",
        label: "Keep paths that match",
        placeholder: "/docs/*",
        required: true,
      },
    ],
    outputs: [
      { id: "keep", label: "Keep" },
      { id: "skip", label: "Skip" },
    ],
    config: { path: "" },
    summary: (c) => c.path,
  },
  extract: {
    label: "Extract",
    fields: [
      {
        key: "prompt",
        label: "What to pull out",
        placeholder: "The plan names and their monthly price",
        long: true,
        required: true,
      },
    ],
    config: { prompt: "" },
    summary: (c) => c.prompt,
  },
  compare: {
    label: "Compare",
    fields: [
      {
        key: "against",
        label: "Compare with",
        options: ["The last run", "The first run"],
      },
    ],
    outputs: [
      { id: "changed", label: "Changed" },
      { id: "same", label: "Same" },
    ],
    config: { against: "The last run" },
    summary: (c) => c.against,
  },
  send: {
    label: "Send",
    fields: [
      { key: "target", label: "Send to", options: TARGETS },
      {
        key: "address",
        label: "Address",
        placeholder: "https://example.com/hook",
        required: true,
      },
    ],
    outputs: [],
    config: { target: "Webhook", address: "" },
    summary: (c) => c.target,
  },
};

export type Step = { kind: Kind; config: Record<string, string> };
export type Graph = FlowGraph<Step>;

/** A node of this kind, with its ports and the settings it starts with. */
export function stepNode(
  kind: Kind,
  config: Record<string, string> = {},
): Omit<FlowNode<Step>, "id"> {
  const info = KINDS[kind];
  return {
    label: info.label,
    ...(info.inputs && { inputs: info.inputs }),
    ...(info.outputs && { outputs: info.outputs }),
    data: { kind, config: { ...info.config, ...config } },
  };
}

/** What still keeps the steps from running, in words. */
export function problems(graph: Graph): { id: string; text: string }[] {
  if (!graph.nodes.length) return [{ id: "", text: "Add a step to begin" }];
  return graph.nodes.flatMap((node) => {
    const { kind, config } = node.data!;
    const missing = KINDS[kind].fields
      .filter((f) => f.required && !config[f.key]?.trim())
      .map((f) => ({
        id: node.id,
        text: `${node.label}: fill in “${f.label}”`,
      }));
    const isLoose =
      kind !== "schedule" && !graph.edges.some((e) => e.to === node.id);
    return isLoose
      ? [
          ...missing,
          { id: node.id, text: `${node.label}: nothing leads to it` },
        ]
      : missing;
  });
}

/** The steps in the order they run: each wave waits for the one before. */
export function waves(graph: Graph): string[][] {
  const done = new Set<string>();
  const result: string[][] = [];
  let left = graph.nodes.map((n) => n.id);
  while (left.length) {
    const ready = left.filter((id) =>
      graph.edges.every((e) => e.to !== id || done.has(e.from)),
    );
    if (!ready.length) break;
    for (const id of ready) done.add(id);
    result.push(ready);
    left = left.filter((id) => !done.has(id));
  }
  return result;
}

// A page that a filter drops, or that did not change, goes no further.
const IDLE = new Set(["skip", "same"]);

/** The steps a run reaches when every filter keeps and every page changed. */
export function reached(graph: Graph): Set<string> {
  const result = new Set<string>();
  for (const id of waves(graph).flat()) {
    const into = graph.edges.filter((e) => e.to === id);
    if (
      !into.length ||
      into.some((e) => result.has(e.from) && !IDLE.has(e.fromPort ?? ""))
    )
      result.add(id);
  }
  return result;
}

export type Pipeline = {
  slug: string;
  name: string;
  summary: string;
  region: string;
  active: boolean;
  graph: Graph;
};

type Link = [from: string, to: string, port?: string];
type Seed = [id: string, kind: Kind, config?: Record<string, string>];

export const graphOf = (steps: Seed[], links: Link[]): Graph => ({
  nodes: steps.map(([id, kind, config]) => ({ id, ...stepNode(kind, config) })),
  edges: links.map(([from, to, fromPort]) => ({
    id: `${from}-${to}`,
    from,
    to,
    ...(fromPort && { fromPort }),
  })),
});

export const PIPELINES: Pipeline[] = [
  {
    slug: "docs-index",
    name: "Docs index",
    summary: "Keeps the support agent's copy of the docs fresh.",
    region: "iad",
    active: true,
    graph: graphOf(
      [
        ["when", "schedule", { every: "Hour" }],
        ["crawl", "crawl", { url: "https://example.com/docs", limit: "800" }],
        ["filter", "filter", { path: "/docs/*" }],
        ["scrape", "scrape", { format: "Markdown" }],
        ["store", "send", { target: "S3 bucket", address: "s3://docs-index" }],
      ],
      [
        ["when", "crawl"],
        ["crawl", "filter"],
        ["filter", "scrape", "keep"],
        ["scrape", "store"],
      ],
    ),
  },
  {
    slug: "price-watch",
    name: "Price watch",
    summary: "Tells sales when a competitor changes a plan.",
    region: "fra",
    active: true,
    graph: graphOf(
      [
        ["when", "schedule", { every: "Day" }],
        ["crawl", "crawl", { url: "https://example.com/pricing", limit: "20" }],
        ["plans", "extract", { prompt: "Plan names and monthly prices" }],
        ["compare", "compare"],
        ["slack", "send", { target: "Slack", address: "#sales" }],
        ["log", "send", { target: "S3 bucket", address: "s3://price-log" }],
      ],
      [
        ["when", "crawl"],
        ["crawl", "plans"],
        ["plans", "compare"],
        ["compare", "slack", "changed"],
        ["compare", "log", "same"],
      ],
    ),
  },
  {
    slug: "job-digest",
    name: "Job digest",
    summary: "Mails the new roles from forty career pages.",
    region: "sin",
    active: true,
    graph: graphOf(
      [
        ["when", "schedule", { every: "Week" }],
        [
          "crawl",
          "crawl",
          { url: "https://example.org/careers", limit: "400" },
        ],
        ["roles", "extract", { prompt: "Role, team, city and link" }],
        ["mail", "send", { target: "Email", address: "team@example.com" }],
      ],
      [
        ["when", "crawl"],
        ["crawl", "roles"],
        ["roles", "mail"],
      ],
    ),
  },
  {
    slug: "press-mentions",
    name: "Press mentions",
    summary: "Saves each article that names the company.",
    region: "gru",
    active: false,
    graph: graphOf(
      [
        ["when", "schedule", { every: "15 minutes" }],
        ["crawl", "crawl", { url: "https://example.net/news", limit: "150" }],
        ["shot", "scrape", { format: "Screenshot" }],
        ["text", "scrape", { format: "Markdown" }],
        ["hook", "send", { address: "https://example.com/press" }],
      ],
      [
        ["when", "crawl"],
        ["crawl", "shot"],
        ["crawl", "text"],
        ["shot", "hook"],
        ["text", "hook"],
      ],
    ),
  },
];

export type Run = {
  id: string;
  pipeline: string;
  region: string;
  /** When it began, in ISO and UTC. */
  started: string;
  pages: number;
  seconds: number;
  status: "done" | "partial" | "failed";
};

/** The moment the demo is set at. */
const NOW = Date.UTC(2026, 11, 22, 9, 0);
const HOUR = 3_600_000;

// Each pipeline repeats at its own pace; the pages drift a little per run.
const paces: [slug: string, hours: number, pages: number, count: number][] = [
  ["docs-index", 1, 412, 14],
  ["price-watch", 24, 18, 8],
  ["job-digest", 168, 367, 4],
  ["press-mentions", 6, 96, 6],
];

export const RUNS: Run[] = paces
  .flatMap(([slug, hours, pages, count], p) =>
    Array.from({ length: count }, (_, i): Run => {
      const drift = ((i * 7 + p * 5) % 11) - 5;
      const failed = slug === "press-mentions" && i === 0;
      const status = failed ? "failed" : (i + p) % 9 === 4 ? "partial" : "done";
      const fetched = failed
        ? 0
        : Math.max(1, pages + drift * (pages > 50 ? 4 : 1));
      return {
        id: `${slug}-${count - i}`,
        pipeline: slug,
        region: PIPELINES[p]!.region,
        started: new Date(
          NOW - i * hours * HOUR - (p * 13 + 4) * 60_000,
        ).toISOString(),
        pages: fetched,
        seconds: failed ? 30 : Math.round(fetched * 0.42) + 6,
        status,
      };
    }),
  )
  .toSorted((a, b) => b.started.localeCompare(a.started));

export const RUN_STATUS = {
  done: { label: "Done", tone: "success" },
  partial: { label: "Partial", tone: "warning" },
  failed: { label: "Failed", tone: "danger" },
} as const;
