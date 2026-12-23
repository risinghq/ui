// The workspace as the reader has edited it. The seed renders on the server;
// the saved edits apply once the page is live, so hydration sees the seed.

import { createStore, flush, snapshot } from "solid-js";

import {
  CYCLES,
  ISSUES,
  STATUSES,
  type Cycle,
  type Issue,
  type Status,
} from "./data.ts";

const KEY = "tracklane-workspace";

type Edit = Partial<Pick<Issue, "status" | "priority" | "assignee">>;
type Saved = {
  edits: Record<string, Edit>;
  cycles: Cycle[];
  /** The board's card order in each column, as the reader left it. */
  order: Record<string, string[]>;
};

const [saved, setSaved] = createStore<Saved>({
  edits: {},
  cycles: [],
  order: {},
});

// A write applies at the next flush, so flush first or the save misses it.
function persist() {
  flush();
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot(saved)));
  } catch {}
}

/** Applies the edits saved in this browser. Call it once the page is live. */
export function restore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw)
      setSaved(() => ({
        edits: {},
        cycles: [],
        order: {},
        ...(JSON.parse(raw) as Partial<Saved>),
      }));
  } catch {}
}

export const issues = (): Issue[] =>
  ISSUES.map((issue) => {
    const edit = saved.edits[issue.id];
    return edit ? { ...issue, ...edit } : issue;
  });

export const issue = (id: string) => issues().find((i) => i.id === id);

export const cycles = (): Cycle[] => [...CYCLES, ...saved.cycles];

export function editIssue(id: string, edit: Edit) {
  setSaved((s) => {
    s.edits[id] = { ...s.edits[id], ...edit };
  });
  persist();
}

/** Each status's issue ids, in the order the reader left them on the board. */
export function boardOrder(): Record<string, string[]> {
  const columns: Record<string, string[]> = {};
  for (const { value } of STATUSES) {
    const order = saved.order[value] ?? [];
    const place = (id: string) => {
      const at = order.indexOf(id);
      return at === -1 ? order.length : at;
    };
    columns[value] = issues()
      .filter((i) => i.status === value)
      .map((i) => i.id)
      .sort((a, b) => place(a) - place(b));
  }
  return columns;
}

/** Saves the board after a move, and the moved card's new status. */
export function moveCard(
  columns: Record<string, string[]>,
  id: string,
  to: Status,
) {
  setSaved((s) => {
    s.order = columns;
    s.edits[id] = { ...s.edits[id], status: to };
  });
  persist();
}

export function addCycle(start: string, end: string): Cycle {
  const all = cycles();
  const cycle = { number: all[all.length - 1]!.number + 1, start, end };
  setSaved((s) => {
    s.cycles.push(cycle);
  });
  persist();
  return cycle;
}
