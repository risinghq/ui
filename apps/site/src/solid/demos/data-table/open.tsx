import { DataTable, type Column } from "@risinghq/ui/solid/data-table";
import { Drawer } from "@risinghq/ui/solid/overlay";
import { createSignal } from "solid-js";

import { invoices, money, type Invoice } from "./invoices.ts";

const columns: Column<Invoice>[] = [
  { key: "id", header: "Invoice", sort: true },
  { key: "customer", header: "Customer", sort: true },
  {
    key: "amount",
    header: "Amount",
    align: "end",
    cell: (row) => money(row.amount),
  },
];

export default function Open() {
  const [invoice, setInvoice] = createSignal(invoices[0]);
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <DataTable
        label="Invoices"
        rows={invoices}
        rowKey={(row) => row.id}
        columns={columns}
        pageSize={5}
        selectable
        onRowOpen={(row) => {
          setInvoice(row);
          setOpen(true);
        }}
      />
      <Drawer
        open={open()}
        onOpenChange={setOpen}
        title={`Invoice ${invoice()?.id}`}
      >
        <p>
          {invoice()?.customer} owes {money(invoice()?.amount ?? 0)}.
        </p>
      </Drawer>
    </>
  );
}
