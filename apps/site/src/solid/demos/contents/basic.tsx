import { Contents } from "@risinghq/ui/solid/contents";
import { For } from "solid-js";

const SECTIONS = [
  { id: "contents-plans", title: "Plans" },
  { id: "contents-billing", title: "Billing" },
  { id: "contents-invoices", title: "Invoices", level: 3 as const },
  { id: "contents-refunds", title: "Refunds", level: 3 as const },
  { id: "contents-support", title: "Support" },
];

export default function Basic() {
  return (
    <div
      style={{
        display: "grid",
        "grid-template-columns": "minmax(0, 1fr) 10rem",
        gap: "var(--space-8)",
        width: "100%",
      }}
    >
      <div
        style={{ "block-size": "18rem", "overflow-y": "auto" }}
        tabindex="0"
        role="region"
        aria-label="Pricing"
      >
        <For each={SECTIONS}>
          {(section) => (
            <section style={{ "min-block-size": "12rem" }}>
              <h3 id={section.id} style={{ margin: 0 }}>
                {section.title}
              </h3>
              <p>
                Each section is taller than a third of the box, so the rail
                moves one link at a time as you scroll.
              </p>
            </section>
          )}
        </For>
      </div>
      <Contents
        items={SECTIONS.map((section) => ({
          href: `#${section.id}`,
          label: section.title,
          level: section.level,
        }))}
      />
    </div>
  );
}
