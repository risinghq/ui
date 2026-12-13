import { DescriptionList, Table } from "@risinghq/ui/solid/elements";
import { ScrollArea } from "@risinghq/ui/solid/scroll-area";
import { For } from "solid-js";

const RELEASES = [
  [
    "v2.4.0",
    "Dec 2",
    "Tables keep their header row in view while they scroll.",
  ],
  ["v2.3.2", "Nov 21", "Toasts pause their timers while the window is hidden."],
  ["v2.3.1", "Nov 12", "Dialogs return focus to the button that opened them."],
  ["v2.3.0", "Oct 30", "Menus open on Arrow Down and skip disabled items."],
  ["v2.2.4", "Oct 18", "Sliders snap to the nearest step past either end."],
  ["v2.2.3", "Oct 6", "Date pickers keep the month when the locale changes."],
  [
    "v2.2.2",
    "Sep 24",
    "Tooltips wait a moment before moving to a new trigger.",
  ],
  ["v2.2.0", "Sep 9", "Comboboxes load their options while you type."],
] as const;

export function ScrollAreas() {
  return (
    <ScrollArea label="Release notes" height="16rem">
      <DescriptionList
        items={RELEASES.map(([version, date, text]) => ({
          term: `${version} · ${date}`,
          detail: text,
        }))}
      />
    </ScrollArea>
  );
}

const INVOICES = [
  ["INV-1042", "Northwind", "$1,200.00"],
  ["INV-1041", "Globex", "$860.00"],
  ["INV-1040", "Initech", "$310.50"],
  ["INV-1039", "Umbrella", "$2,045.00"],
  ["INV-1038", "Hooli", "$99.00"],
  ["INV-1037", "Stark", "$4,310.00"],
  ["INV-1036", "Wayne", "$725.25"],
  ["INV-1035", "Acme", "$1,080.00"],
  ["INV-1034", "Soylent", "$415.75"],
  ["INV-1033", "Cyberdyne", "$3,600.00"],
] as const;

export function ScrollTable() {
  return (
    <ScrollArea label="Invoices" height="13rem">
      <Table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Customer</th>
            <th data-align="end">Amount</th>
          </tr>
        </thead>
        <tbody>
          <For each={INVOICES}>
            {([id, customer, amount]) => (
              <tr>
                <td>{id}</td>
                <td>{customer}</td>
                <td data-align="end">{amount}</td>
              </tr>
            )}
          </For>
        </tbody>
      </Table>
    </ScrollArea>
  );
}
