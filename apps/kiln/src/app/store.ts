// The account as the reader has edited it. The seed renders on the server; the
// saved edits apply once the page is live, so hydration sees the seed.

import { createSignal } from "solid-js";

import {
  PIPELINES,
  RUNS,
  type Graph,
  type Pipeline,
  type Run,
} from "./data.ts";

const KEY = "kiln-account";

type Edit = Partial<Pick<Pipeline, "active" | "graph">>;
type Saved = {
  edits: Record<string, Edit>;
  created: Pipeline[];
  runs: Run[];
};

const EMPTY: Saved = { edits: {}, created: [], runs: [] };
// A signal of plain objects: Flow compares graphs by identity.
const [saved, setSaved] = createSignal<Saved>(EMPTY);
/** Whether the saved edits are in place, so an unknown pipeline is known to be one. */
export const [restored, setRestored] = createSignal(false);

function update(change: (now: Saved) => Saved) {
  setSaved((now) => {
    const next = change(now);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    return next;
  });
}

/** Applies the edits saved in this browser. Call it once the page is live. */
export function restore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) setSaved({ ...EMPTY, ...(JSON.parse(raw) as Partial<Saved>) });
  } catch {}
  setRestored(true);
}

export const pipelines = (): Pipeline[] =>
  [...PIPELINES, ...saved().created].map((p) => {
    const own = saved().edits[p.slug];
    return own ? { ...p, ...own } : p;
  });

export const pipeline = (slug: string) =>
  pipelines().find((p) => p.slug === slug);

export const runs = (): Run[] => [...saved().runs, ...RUNS];

export const runsOf = (slug: string) =>
  runs().filter((run) => run.pipeline === slug);

function edit(slug: string, change: Edit) {
  update((now) => ({
    ...now,
    edits: { ...now.edits, [slug]: { ...now.edits[slug], ...change } },
  }));
}

export const saveGraph = (slug: string, graph: Graph) => edit(slug, { graph });
export const setActive = (slug: string, active: boolean) =>
  edit(slug, { active });

/** Saves a new pipeline and returns its slug, free of the ones in use. */
export function createPipeline(draft: Omit<Pipeline, "slug">): string {
  const stem =
    draft.name
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-")
      .replaceAll(/^-|-$/g, "") || "pipeline";
  const used = new Set(pipelines().map((p) => p.slug));
  let slug = stem;
  for (let n = 2; used.has(slug) || slug === "yours"; n++)
    slug = `${stem}-${n}`;
  update((now) => ({ ...now, created: [...now.created, { ...draft, slug }] }));
  return slug;
}

export function addRun(run: Omit<Run, "id">) {
  update((now) => ({
    ...now,
    runs: [{ ...run, id: `${run.pipeline}-${run.started}` }, ...now.runs],
  }));
}
