import { Button } from "@risinghq/ui/solid/button";
import { DataTable, type Column } from "@risinghq/ui/solid/data-table";
import { Badge } from "@risinghq/ui/solid/elements";

import { invoices, money, type Invoice } from "./invoices.ts";

const tone = { Paid: "success", Due: undefined, Overdue: "danger" } as const;

const columns: Column<Invoice>[] = [
  { key: "id", header: "Invoice", sort: true },
  { key: "customer", header: "Customer", sort: true },
  {
    key: "status",
    header: "Status",
    cell: (row) => <Badge tone={tone[row.status]}>{row.status}</Badge>,
  },
  {
    key: "amount",
    header: "Amount",
    sort: true,
    align: "end",
    cell: (row) => money(row.amount),
  },
];

const remind = (selected: string[], clear: () => void) => (
  <Button size="sm" onClick={clear}>
    Send {selected.length} reminders
  </Button>
);

export default function Basic() {
  return (
    <DataTable
      label="Invoices"
      rows={invoices}
      rowKey={(row) => row.id}
      columns={columns}
      pageSize={5}
      selectable
      search={(row, query) => row.customer.toLowerCase().includes(query)}
      searchPlaceholder="Search customers"
      defaultSort={{ key: "id", dir: "descending" }}
      actions={remind}
    />
  );
}
