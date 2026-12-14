import { Badge } from "@risinghq/ui/solid/elements";
import { Marquee } from "@risinghq/ui/solid/motifs";
import { For } from "solid-js";

const NAMES = ["Northwind", "Halcyon", "Lumen", "Basalt", "Quarry", "Fernway"];
const TAGS = ["Invoices", "Payroll", "Inventory", "Reports", "Audit", "Tax"];

export function Marquees() {
  return (
    <div style={{ display: "grid", gap: "1.5rem", width: "100%" }}>
      <Marquee label="Customers">
        <For each={NAMES}>
          {(name) => (
            <span style={{ "font-size": "1.25rem", "font-weight": 600 }}>
              {name}
            </span>
          )}
        </For>
      </Marquee>
      <Marquee label="Modules" reverse>
        <For each={TAGS}>{(tag) => <Badge>{tag}</Badge>}</For>
      </Marquee>
    </div>
  );
}
