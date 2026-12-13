import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import {
  BarChart,
  BarList,
  LineChart,
  Sparkline,
  Tracker,
} from "../src/chart.tsx";
import { Stat } from "../src/elements.tsx";

const html = (render: () => unknown) =>
  renderToString(render as never).replaceAll(/ data-hk="[^"]*"/g, "");

const LABELS = ["Jan", "Feb", "Mar", "Apr"];

test("a line chart renders its final layout and a data table on the server", () => {
  const out = html(() => (
    <LineChart
      title="Signups"
      labels={LABELS}
      series={[
        { name: "Web", values: [10, 20, 30, 40] },
        { name: "App", values: [5, 8, null, 20] },
      ]}
      highlight="Web"
      references={[{ value: 25, label: "Goal" }]}
    />
  ));
  expect(out).toMatch(/role="img"[^>]*aria-label="Signups"/);
  expect(out).toMatch(/data-slot="chart-line"[^>]*data-context/);
  expect(out).toContain("var(--chart-1)");
  expect(out).toMatch(/data-slot="chart-reference" style="--at: ?0\.625/);
  expect(out).toMatch(/data-slot="chart-labels"/);
  expect(out).toMatch(/<th scope="row">Mar<\/th><td>30<\/td><td><\/td>/);
  expect(out).not.toContain('data-slot="chart-readout"');
});

test("a bar chart with several series has a legend and a bar per value", () => {
  const out = html(() => (
    <BarChart
      labels={LABELS}
      series={[
        { name: "In", values: [1, 2, 3, 4] },
        { name: "Out", values: [-1, 2, 0, 4] },
      ]}
    />
  ));
  expect(out.match(/data-slot="chart-bar"/g)).toHaveLength(8);
  expect(out).toMatch(/data-slot="chart-legend"[^>]*>.*In.*Out/);
  expect(out).toMatch(/data-slot="chart-bar" data-negative/);
  expect(out).toMatch(/data-slot="chart-rule" data-zero/);
});

test("data shapes render as the slots charts.css keys on", () => {
  const out = html(() => (
    <>
      <Stat
        label="Revenue"
        value="$10"
        chart={<Sparkline values={[1, 3, 2]} kind="area" reference={2} />}
      />
      <BarList
        items={[
          { name: "Docs", value: 50 },
          { name: "Home", value: 200, href: "/" },
        ]}
      />
      <Tracker
        label="Uptime"
        items={[{ tone: "success", label: "Mon ok" }, { label: "Tue" }]}
      />
    </>
  ));
  expect(out).toMatch(
    /data-slot="stat-chart"><span data-slot="sparkline" aria-hidden="true">/,
  );
  expect(out).toMatch(/data-slot="chart-area"/);
  expect(out).toMatch(/data-slot="chart-dot" style="--x: ?1; ?--y: ?0\.5/);
  expect(out).toMatch(
    /--share: ?1[^>]*><a data-slot="bar-list-name" href="\/">Home/,
  );
  expect(out).toMatch(
    /--share: ?0\.25[^>]*><span data-slot="bar-list-name">Docs/,
  );
  expect(out).toMatch(/data-tone="success" title="Mon ok"/);
});
