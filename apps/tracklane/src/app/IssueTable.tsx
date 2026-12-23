import { DataTable, type Column } from "@risinghq/ui/solid/data-table";
import { Select } from "@risinghq/ui/solid/select";
import { For, createMemo, createSignal, onSettled } from "solid-js";

import {
  LABELS,
  MEMBERS,
  PRIORITIES,
  STATUSES,
  href,
  member,
  project,
  statusLabel,
  type Issue,
} from "./data.ts";
import { Assignee, PriorityMark, StatusMark } from "./marks.tsx";

import "./issue-table.css";
import { issues } from "./store.ts";

const rank =
  <T,>(list: { value: T }[]) =>
  (value: T) =>
    list.findIndex((entry) => entry.value === value);
// Work closest to shipping first, then what waits, then what shipped.
const statusRank = (status: Issue["status"]) =>
  ["review", "progress", "todo", "backlog", "done"].indexOf(status);
const priorityRank = rank(PRIORITIES);

const day = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
export const shortDate = (iso: string) =>
  day.format(new Date(`${iso}T00:00:00Z`));

const columns: Column<Issue>[] = [
  {
    key: "id",
    header: "ID",
    sort: (a, b) => a.id.localeCompare(b.id, "en", { numeric: true }),
  },
  {
    key: "priority",
    header: "Priority",
    cell: (row) => <PriorityMark priority={row.priority} />,
    sort: (a, b) => priorityRank(a.priority) - priorityRank(b.priority),
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => (
      <span class="issue-status">
        <StatusMark status={row.status} />
        {statusLabel(row.status)}
      </span>
    ),
    sort: (a, b) => statusRank(a.status) - statusRank(b.status),
  },
  { key: "title", header: "Title", sort: true },
  {
    key: "project",
    header: "Project",
    cell: (row) => project(row.project)?.name ?? "",
    sort: (a, b) =>
      (project(a.project)?.name ?? "~").localeCompare(
        project(b.project)?.name ?? "~",
      ),
  },
  {
    key: "assignee",
    header: "Assignee",
    cell: (row) => (
      <span class="issue-person">
        <Assignee id={row.assignee} />
        <span>{member(row.assignee)?.name ?? "Nobody"}</span>
      </span>
    ),
  },
  {
    key: "updated",
    header: "Updated",
    cell: (row) => shortDate(row.updated),
    sort: true,
    align: "end",
  },
];

type Filters = {
  status: string;
  priority: string;
  assignee: string;
  label: string;
};
const ANY: Filters = { status: "", priority: "", assignee: "", label: "" };
const any = (label: string) => ({ value: "", label });

const FILTERS: {
  key: keyof Filters;
  label: string;
  options: { value: string; label: string }[];
}[] = [
  { key: "status", label: "Status", options: [any("Any status"), ...STATUSES] },
  {
    key: "priority",
    label: "Priority",
    options: [any("Any priority"), ...PRIORITIES],
  },
  {
    key: "assignee",
    label: "Assignee",
    options: [
      any("Anyone"),
      { value: "nobody", label: "Nobody" },
      ...MEMBERS.map((m) => ({ value: m.id, label: m.name })),
    ],
  },
  {
    key: "label",
    label: "Label",
    options: [any("Any label"), ...LABELS.map((l) => ({ value: l, label: l }))],
  },
];

function matches(issue: Issue, f: Filters) {
  return (
    (!f.status || issue.status === f.status) &&
    (!f.priority || issue.priority === f.priority) &&
    (!f.assignee || (issue.assignee ?? "nobody") === f.assignee) &&
    (!f.label || issue.labels.includes(f.label as Issue["labels"][number]))
  );
}

/** The issues `scope` keeps, filtered by the query string so a filtered list has a URL. */
export function IssueTable(props: {
  label: string;
  scope?: (issue: Issue) => boolean;
  /** Fields the scope makes the same on every row; their filters and columns are left out. */
  fixed?: (keyof Filters | "project")[];
}) {
  const [filters, setFilters] = createSignal<Filters>(ANY);
  onSettled(() => {
    const query = new URLSearchParams(location.search);
    setFilters(
      Object.fromEntries(
        Object.keys(ANY).map((k) => [k, query.get(k) ?? ""]),
      ) as Filters,
    );
  });
  const set = (key: keyof Filters, value: string) => {
    const next = { ...filters(), [key]: value };
    setFilters(next);
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) query.set(k, v);
    const search = query.size ? `?${query}` : "";
    history.replaceState(null, "", `${location.pathname}${search}`);
  };
  const rows = createMemo(() =>
    issues()
      .filter((issue) => props.scope?.(issue) ?? true)
      .filter((issue) => matches(issue, filters())),
  );
  return (
    <DataTable
      label={props.label}
      filters={
        <div class="issue-filters" role="group" aria-label="Filters">
          <For each={FILTERS.filter((f) => !props.fixed?.includes(f.key))}>
            {(filter) => (
              <Select
                aria-label={filter.label}
                options={filter.options}
                value={filters()[filter.key]}
                onValueChange={(value) => set(filter.key, value ?? "")}
              />
            )}
          </For>
        </div>
      }
      rows={rows()}
      rowKey={(row) => row.id}
      columns={columns.filter(
        (c) => !props.fixed?.includes(c.key as keyof Filters),
      )}
      rowHref={(row) => href.issue(row.id)}
      search={(row, query) =>
        `${row.id} ${row.title}`.toLowerCase().includes(query.toLowerCase())
      }
      searchPlaceholder="Filter by title or ID"
      defaultSort={{ key: "status", dir: "ascending" }}
      pageSize={15}
      stack
      empty={(query) =>
        query
          ? `No issue matches “${query}”.`
          : "No issue matches these filters."
      }
    />
  );
}
