import { Person } from "@risinghq/ui/solid/avatar";
import { SegmentedControl } from "@risinghq/ui/solid/choice";
import { DataTable } from "@risinghq/ui/solid/data-table";
import { createMemo, createSignal } from "solid-js";

import { invoices, money } from "./invoices.ts";

const views = [
  { value: "all", label: "All" },
  { value: "Due", label: "Due" },
  { value: "Overdue", label: "Overdue" },
];

export default function Flush() {
  const [view, setView] = createSignal("all");
  const shown = createMemo(() =>
    invoices.filter(({ status }) => view() === "all" || status === view()),
  );

  return (
    <DataTable
      variant="flush"
      label="Invoices"
      rows={shown()}
      rowKey={(row) => row.id}
      pageSize={6}
      stack
      views={
        <SegmentedControl
          label="Status"
          options={views}
          value={view()}
          onValueChange={setView}
        />
      }
      search={(row, query) =>
        row.customer.toLowerCase().includes(query.toLowerCase())
      }
      columns={[
        {
          key: "customer",
          header: "Customer",
          line: 1,
          cell: (row) => <Person name={row.customer} shape="square" />,
        },
        { key: "id", header: "Invoice", line: 2 },
        { key: "status", header: "Status", line: 2, align: "end" },
        {
          key: "amount",
          header: "Amount",
          align: "end",
          line: 1,
          cell: (row) => money(row.amount),
        },
      ]}
    />
  );
}
