// The set the camera films: an operations dashboard in plain markup, 1440 by
// 900 pixels. Its numbers are made up; the charts come from fixed sine sums so
// every copy looks the same.

const W = 640;
const H = 200;

function series(n: number, seed: number): number[] {
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return (
      0.55 +
      0.18 * Math.sin(t * 7 + seed) +
      0.09 * Math.sin(t * 19 + seed * 2) +
      0.05 * Math.sin(t * 41 + seed * 3)
    );
  });
}

function area(values: number[]): { line: string; fill: string } {
  const pts = values.map(
    (v, i) =>
      `${((i / (values.length - 1)) * W).toFixed(1)},${(H - v * H).toFixed(1)}`,
  );
  const line = `M${pts.join("L")}`;
  return { line, fill: `${line}L${W},${H}L0,${H}Z` };
}

function chart(key: string): string {
  const a = area(series(48, 0.4));
  const b = area(series(48, 2.1).map((v) => v * 0.55));
  const grid = [0.25, 0.5, 0.75]
    .map((g) => `<line x1="0" x2="${W}" y1="${H * g}" y2="${H * g}" />`)
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="dash-chart">
    <defs><linearGradient id="dash-fill-${key}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#2f8cff" stop-opacity="0.45" />
      <stop offset="1" stop-color="#2f8cff" stop-opacity="0" />
    </linearGradient></defs>
    <g class="grid">${grid}</g>
    <path d="${a.fill}" fill="url(#dash-fill-${key})" />
    <path d="${a.line}" class="primary" />
    <path d="${b.line}" class="secondary" />
  </svg>`;
}

function bars(): string {
  return series(14, 5.3)
    .map(
      (v, i) =>
        `<span style="height:${Math.round(v * 100)}%" ${i === 9 ? 'class="hot"' : ""}></span>`,
    )
    .join("");
}

const STATS = [
  ["Requests", "2.41M", "+12.4%", "up"],
  ["p95 latency", "182 ms", "−8 ms", "up"],
  ["Error rate", "0.21%", "+0.03%", "down"],
  ["Deploys", "38", "+6", "up"],
] as const;

const DEPLOYS = [
  ["main", "a41f9c2", "Ready", "1m 12s", "2 min ago"],
  ["feat/search", "7be03d1", "Building", "—", "4 min ago"],
  ["main", "0c9d2ee", "Ready", "58s", "26 min ago"],
  ["fix/session", "e3a17b0", "Failed", "41s", "1 h ago"],
  ["main", "5d22f81", "Ready", "1m 03s", "3 h ago"],
] as const;

const NAV = ["Overview", "Deploys", "Traffic", "Logs", "Storage", "Settings"];

/** The dashboard's markup. `key` keeps its SVG ids unique on the page. */
export function dashboard(key: string): string {
  const stats = STATS.map(
    ([label, value, delta, dir]) => `<div class="dash-card dash-stat">
      <p class="label">${label}</p>
      <p class="value">${value}</p>
      <p class="delta ${dir}">${delta}</p>
    </div>`,
  ).join("");
  const rows = DEPLOYS.map(
    ([branch, sha, status, took, when]) => `<tr>
      <td>${branch}</td><td class="mono">${sha}</td>
      <td><span class="pill-status ${status.toLowerCase()}">${status}</span></td>
      <td class="mono">${took}</td><td class="muted">${when}</td>
    </tr>`,
  ).join("");
  const nav = NAV.map(
    (n, i) => `<li${i === 0 ? ' class="on"' : ""}>${n}</li>`,
  ).join("");
  return `<div class="dash">
    <aside class="dash-side">
      <p class="dash-brand"><span></span>relay</p>
      <ul>${nav}</ul>
      <div class="dash-usage">
        <p>Bandwidth</p>
        <div class="meter"><span style="width:64%"></span></div>
        <p class="muted">642 GB of 1 TB</p>
      </div>
    </aside>
    <section class="dash-main">
      <header class="dash-head">
        <div><p class="muted">Production</p><h3>Overview</h3></div>
        <div class="dash-range"><span>24h</span><span class="on">7d</span><span>30d</span></div>
      </header>
      <div class="dash-stats">${stats}</div>
      <div class="dash-row">
        <div class="dash-card dash-traffic">
          <p class="label">Traffic</p>
          <p class="value">418k <span class="muted">visits this week</span></p>
          ${chart(key)}
        </div>
        <div class="dash-card dash-regions">
          <p class="label">Edge requests</p>
          <div class="dash-bars">${bars()}</div>
          <p class="muted">Peak at 21:00 UTC</p>
        </div>
      </div>
      <div class="dash-card dash-deploys">
        <p class="label">Recent deploys</p>
        <table>
          <thead><tr><th>Branch</th><th>Commit</th><th>Status</th><th>Build</th><th>When</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
  </div>`;
}
