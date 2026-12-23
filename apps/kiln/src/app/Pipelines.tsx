import { LinkButton } from "@risinghq/ui/solid/button";
import { DataTable, type Column } from "@risinghq/ui/solid/data-table";
import { Status } from "@risinghq/ui/solid/elements";
import { Icon } from "@risinghq/ui/solid/icon";
import { Plus } from "lucide";
import { Show, createMemo } from "solid-js";

import { href, region, type Pipeline, type Run } from "./data.ts";
import { Frame } from "./Frame.tsx";
import { RunStatus, shortTime } from "./marks.tsx";

import "./pipelines.css";
import { pipelines, runsOf } from "./store.ts";

type Row = Pipeline & { last?: Run };

const columns: Column<Row>[] = [
  { key: "name", header: "Name", sort: true },
  {
    key: "summary",
    header: "What it does",
    cell: (row) => <span class="pipeline-summary">{row.summary}</span>,
  },
  {
    key: "active",
    header: "Schedule",
    cell: (row) => (
      <Status tone={row.active ? "success" : undefined}>
        {row.active ? "On" : "Paused"}
      </Status>
    ),
    sort: (a, b) => Number(b.active) - Number(a.active),
  },
  {
    key: "region",
    header: "Region",
    cell: (row) => region(row.region).city,
    sort: (a, b) => region(a.region).city.localeCompare(region(b.region).city),
  },
  {
    key: "last",
    header: "Last run (UTC)",
    cell: (row) => (
      <Show when={row.last} fallback="Never">
        {(run) => (
          <span class="pipeline-last">
            <RunStatus status={run().status} />
            {shortTime(run().started)}
          </span>
        )}
      </Show>
    ),
    sort: (a, b) =>
      (a.last?.started ?? "").localeCompare(b.last?.started ?? ""),
  },
];

export function Pipelines() {
  const rows = createMemo<Row[]>(() =>
    pipelines().map((p) => ({ ...p, last: runsOf(p.slug)[0] })),
  );
  return (
    <Frame
      place="pipelines"
      crumbs={[{ label: "Pipelines", href: href.home }]}
      title="Pipelines"
      summary="Each one fetches pages on a schedule and sends on what it finds."
      actions={
        <LinkButton variant="primary" size="sm" href={href.create}>
          <Icon icon={Plus} />
          New pipeline
        </LinkButton>
      }
    >
      <DataTable
        label="Pipelines"
        rows={rows()}
        rowKey={(row) => row.slug}
        rowHref={(row) => href.pipeline(row.slug)}
        columns={columns}
        search={(row, query) =>
          `${row.name} ${row.summary}`.toLowerCase().includes(query)
        }
        searchPlaceholder="Find a pipeline"
        stack
        empty={(query) => `No pipeline matches “${query}”.`}
      />
    </Frame>
  );
}
