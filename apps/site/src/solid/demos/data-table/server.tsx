import { DataTable, type Column } from "@risinghq/ui/solid/data-table";
import { Badge } from "@risinghq/ui/solid/elements";
import {
  matchingRows,
  pageOfRows,
  type TablePage,
  type TableView,
} from "@risinghq/ui/table-view";
import { createSignal, onSettled } from "solid-js";

import { invoices, money, type Invoice } from "./invoices.ts";

const SIZE = 5;
const tone = { Paid: "success", Due: "info", Overdue: "danger" } as const;

const columns: Column<Invoice>[] = [
  { key: "id", header: "Invoice", sort: true, line: 1 },
  { key: "customer", header: "Customer", sort: true, line: 1 },
  {
    key: "status",
    header: "Status",
    line: 2,
    cell: (row) => <Badge tone={tone[row.status]}>{row.status}</Badge>,
  },
  {
    key: "amount",
    header: "Amount",
    sort: true,
    align: "end",
    line: 1,
    cell: (row) => money(row.amount),
  },
];

const isFrom = (row: Invoice, query: string) =>
  row.customer.toLowerCase().includes(query);

/** Stands in for a server that searches, sorts and sends one page. */
function askServer({ page, query, sort }: TableView) {
  const found = matchingRows({
    rows: invoices,
    columns,
    search: isFrom,
    query,
    sort,
  });
  const answer = pageOfRows(found, { page, size: SIZE });
  return new Promise<TablePage<Invoice>>((resolve) => {
    setTimeout(() => resolve(answer), 700);
  });
}

export default function Server() {
  const [view, setView] = createSignal<TableView>({ page: 1, query: "" });
  const [answer, setAnswer] = createSignal<TablePage<Invoice> | undefined>(
    undefined,
  );
  const [isPending, setPending] = createSignal(true);
  let latest: TableView | undefined;

  async function show(next: TableView) {
    latest = next;
    setView(next);
    setPending(true);

    const sent = await askServer(next);
    // An answer to an earlier question may come after a later one.
    if (latest !== next) return;
    setAnswer(sent);
    setPending(false);
  }

  onSettled(() => {
    void show({ page: 1, query: "" });
  });

  return (
    <DataTable
      label="Invoices"
      rows={answer()?.rows ?? []}
      rowKey={(row) => row.id}
      columns={columns}
      pageSize={SIZE}
      stack
      search
      searchPlaceholder="Search customers"
      total={answer()?.total}
      view={view()}
      onViewChange={show}
      pending={isPending()}
    />
  );
}
