import { Waterfall, type Span } from "@risinghq/ui/solid/waterfall";

const files: Record<string, { kind: string; size: string; color: string }> = {
  page: { kind: "HTML", size: "14 kB", color: "var(--chart-1)" },
  style: { kind: "CSS", size: "22 kB", color: "var(--chart-2)" },
  script: { kind: "JS", size: "61 kB", color: "var(--chart-3)" },
  photo: { kind: "Image", size: "180 kB", color: "var(--chart-4)" },
};

const requests: Span[] = [
  { value: "page", label: "index.html", start: 0, duration: 120 },
  { value: "style", label: "site.css", start: 125, duration: 60 },
  { value: "script", label: "app.js", start: 128, duration: 140 },
  { value: "photo", label: "hero.avif", start: 200, duration: 310 },
];

export default function Columns() {
  return (
    <Waterfall
      label="Page load"
      heading="File"
      items={requests}
      columns={[
        { label: "Type", cell: (span) => files[span.value]?.kind },
        { label: "Size", cell: (span) => files[span.value]?.size },
      ]}
      color={(span) => files[span.value]?.color}
      marks={[{ time: 290, label: "First paint" }]}
      format={(ms) => `${ms} ms`}
    />
  );
}
