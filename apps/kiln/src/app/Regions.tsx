import { DataTable, type Column } from "@risinghq/ui/solid/data-table";
import { Status } from "@risinghq/ui/solid/elements";
import { MapView } from "@risinghq/ui/solid/map";
import { WorldClock } from "@risinghq/ui/solid/world-clock";
import { createSignal } from "solid-js";

import { REGIONS, href, type Region } from "./data.ts";
import { Frame } from "./Frame.tsx";

import "./regions.css";

const STATE = {
  normal: { label: "Normal", tone: "success" },
  slow: { label: "Slow", tone: "warning" },
} as const;

const pins = REGIONS.map((r) => ({
  id: r.id,
  label: r.city,
  detail: `${r.median} ms a page, ${r.pages.toLocaleString("en")} pages today`,
  lat: r.lat,
  lng: r.lng,
  color: r.state === "slow" ? "var(--warning)" : "var(--success)",
}));

const columns: Column<Region>[] = [
  { key: "city", header: "Region", sort: true },
  {
    key: "state",
    header: "State",
    cell: (row) => (
      <Status tone={STATE[row.state].tone}>{STATE[row.state].label}</Status>
    ),
    sort: true,
  },
  {
    key: "median",
    header: "Median time a page",
    cell: (row) => `${row.median} ms`,
    sort: true,
    align: "end",
  },
  {
    key: "pages",
    header: "Pages today",
    cell: (row) => row.pages.toLocaleString("en"),
    sort: true,
    align: "end",
  },
];

export function Regions() {
  const [selected, setSelected] = createSignal<string | null>(null);
  let map!: HTMLDivElement;
  return (
    <Frame
      place="regions"
      crumbs={[{ label: "Regions", href: href.regions }]}
      title="Regions"
      summary="A pipeline fetches from one region, so pages see a local visitor."
    >
      <div class="regions">
        <div ref={(el) => (map = el)}>
          <MapView
            label="Regions"
            pins={pins}
            selected={selected()}
            onSelectedChange={setSelected}
          />
        </div>
        <DataTable
          label="Regions"
          rows={REGIONS}
          rowKey={(row) => row.id}
          columns={columns}
          onRowOpen={(row) => {
            setSelected(row.id);
            map.scrollIntoView({ block: "nearest" });
          }}
          defaultSort={{ key: "pages", dir: "descending" }}
          stack
        />
        <section>
          <h2>Local time</h2>
          <WorldClock
            label="Local time in each region"
            zones={REGIONS.map((r) => ({ zone: r.zone, label: r.city }))}
          />
        </section>
      </div>
    </Frame>
  );
}
