import { DataTable, type Column } from "@risinghq/ui/solid/data-table";
import { Select } from "@risinghq/ui/solid/select";
import { createMemo, createSignal, onSettled } from "solid-js";

import { RUN_STATUS, href, region, type Run } from "./data.ts";
import { Frame } from "./Frame.tsx";
import { RunStatus, shortTime } from "./marks.tsx";

import "./runs.css";
import { pipeline, pipelines, runs } from "./store.ts";

const nameOf = (run: Run) => pipeline(run.pipeline)?.name ?? run.pipeline;

const columns: Column<Run>[] = [
  {
    key: "pipeline",
    header: "Pipeline",
    cell: nameOf,
    sort: (a, b) => nameOf(a).localeCompare(nameOf(b)),
  },
  {
    key: "status",
    header: "Result",
    cell: (run) => <RunStatus status={run.status} />,
    sort: true,
  },
  { key: "region", header: "Region", cell: (run) => region(run.region).city },
  {
    key: "started",
    header: "Started (UTC)",
    cell: (run) => shortTime(run.started),
    sort: true,
  },
  {
    key: "pages",
    header: "Pages",
    cell: (run) => run.pages.toLocaleString("en"),
    sort: true,
    align: "end",
  },
  {
    key: "seconds",
    header: "Took",
    cell: (run) =>
      run.seconds < 60
        ? `${run.seconds} s`
        : `${Math.floor(run.seconds / 60)} min ${run.seconds % 60} s`,
    sort: true,
    align: "end",
  },
];

const results = [
  { value: "", label: "Any result" },
  ...Object.entries(RUN_STATUS).map(([value, { label }]) => ({ value, label })),
];

/** Every run, narrowed by the query string so a filtered list has a URL. */
export function Runs() {
  const [filters, setFilters] = createSignal({ pipeline: "", status: "" });
  onSettled(() => {
    const query = new URLSearchParams(location.search);
    setFilters({
      pipeline: query.get("pipeline") ?? "",
      status: query.get("status") ?? "",
    });
  });
  const set = (key: "pipeline" | "status", value: string | null) => {
    const next = { ...filters(), [key]: value ?? "" };
    setFilters(next);
    const query = new URLSearchParams(
      Object.entries(next).filter(([, v]) => v),
    );
    history.replaceState(
      null,
      "",
      query.size ? `${location.pathname}?${query}` : location.pathname,
    );
  };
  const rows = createMemo(() =>
    runs().filter(
      (run) =>
        (!filters().pipeline || run.pipeline === filters().pipeline) &&
        (!filters().status || run.status === filters().status),
    ),
  );
  const names = createMemo(() => [
    { value: "", label: "Any pipeline" },
    ...pipelines().map((p) => ({ value: p.slug, label: p.name })),
  ]);
  return (
    <Frame
      place="runs"
      crumbs={[{ label: "Runs", href: href.runs }]}
      title="Runs"
      summary="What each pipeline fetched, newest first."
    >
      <DataTable
        label="Runs"
        rows={rows()}
        rowKey={(run) => run.id}
        rowHref={(run) => href.pipeline(run.pipeline)}
        columns={columns}
        filters={
          <div class="run-filters" role="group" aria-label="Filters">
            <Select
              aria-label="Pipeline"
              options={names()}
              value={filters().pipeline}
              onValueChange={(value) => set("pipeline", value)}
            />
            <Select
              aria-label="Result"
              options={results}
              value={filters().status}
              onValueChange={(value) => set("status", value)}
            />
          </div>
        }
        defaultSort={{ key: "started", dir: "descending" }}
        pageSize={15}
        stack
        empty={() => "No run matches these filters."}
      />
    </Frame>
  );
}
