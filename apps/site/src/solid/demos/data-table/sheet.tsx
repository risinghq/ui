import { DataTable } from "@risinghq/ui/solid/data-table";

import { invoices, money } from "./invoices.ts";

export default function Sheet() {
  return (
    <DataTable
      variant="sheet"
      label="Invoices"
      rows={invoices}
      rowKey={(row) => row.id}
      pageSize={6}
      columns={[
        { key: "id", header: "Invoice" },
        { key: "customer", header: "Customer" },
        { key: "status", header: "Status" },
        {
          key: "amount",
          header: "Amount",
          align: "end",
          cell: (row) => money(row.amount),
        },
      ]}
    />
  );
}
