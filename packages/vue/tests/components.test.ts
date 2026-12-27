import { expect, test } from "vitest";
import { createCommentVNode, createSSRApp, h, type VNodeChild } from "vue";
import { renderToString } from "vue/server-renderer";

import { ListDetail } from "../src/blocks.ts";
import { Button } from "../src/button.ts";
import { DataTable } from "../src/data-table.ts";
import { Badge, Breadcrumbs, Snippet, Stat } from "../src/elements.ts";
import { TextField } from "../src/field.ts";
import { OtpField } from "../src/otp-field.ts";
import { Dialog } from "../src/overlay.ts";
import { Pagination } from "../src/pagination.ts";

const render = (view: () => VNodeChild) =>
  renderToString(createSSRApp({ render: view }));

test("a secondary, medium button carries no variant or size attribute", async () => {
  const out = await render(() => [
    h(Button, { variant: "secondary" }, () => "Cancel"),
    h(Button, { variant: "primary", size: "sm", class: "wide" }, () => "Save"),
  ]);
  expect(out).not.toMatch(/data-variant="secondary"|data-size="md"/);
  expect(out).toMatch(/data-variant="primary"/);
  expect(out).toMatch(/data-size="sm"/);
  expect(out).toContain("wide");
});

test("renders the element markup elements.css keys on", async () => {
  const out = await render(() => [
    h(Badge, { tone: "neutral" }, () => "Draft"),
    h(Badge, { tone: "success" }, () => "Paid"),
    h(Stat, { label: "Revenue", value: "$10" }),
    h(Breadcrumbs, {
      items: [
        { label: "Billing", href: "/billing" },
        { label: "Invoices", href: "/invoices" },
      ],
    }),
    h(Snippet, { code: "bun add x", class: "cmd" }),
  ]);
  expect(out).toContain('<span data-slot="badge">Draft</span>');
  expect(out).toContain('<span data-slot="badge" data-tone="success">');
  expect(out).not.toContain("stat-delta");
  expect(out).toContain('<a href="/billing">');
  expect(out).toContain('<a href="/invoices" aria-current="page">');
  expect(out).toContain(
    'class="cmd" data-slot="snippet"><code>bun add x</code>',
  );
});

type Row = { id: string; amount: number };
const ROWS: Row[] = Array.from({ length: 12 }, (_, i) => ({
  id: `INV-${i + 1}`,
  amount: (i * 7) % 12,
}));

test("a field with an error shows it and marks the field invalid", async () => {
  const out = await render(() =>
    h(TextField, { label: "Email", name: "email", error: "Enter an email" }),
  );
  expect(out).toContain("Email");
  expect(out).toContain("Enter an email");
  expect(out).toMatch(/data-invalid/);
});

test("the data table sorts every row, then shows the first page", async () => {
  const out = await render(() =>
    h(DataTable<Row>, {
      rows: ROWS,
      label: "Invoices",
      rowKey: (row) => row.id,
      pageSize: 5,
      defaultSort: { key: "amount", dir: "descending" },
      columns: [
        { key: "id", header: "Invoice" },
        { key: "amount", header: "Amount", sort: true, align: "end" },
      ],
    }),
  );
  const amounts = [...out.matchAll(/<td data-align="end">(\d+)<\/td>/g)].map(
    (m) => Number(m[1]),
  );
  expect(amounts).toEqual([11, 10, 9, 8, 7]);
  expect(out).toContain("1–5 of 12");
  expect(out).toContain('aria-sort="descending"');
  expect(out).toContain('data-slot="pagination"');
});

test("the data table shows its empty line when no row is left", async () => {
  const out = await render(() =>
    h(DataTable<Row>, {
      rows: [],
      label: "Invoices",
      rowKey: (row) => row.id,
      columns: [{ key: "id", header: "Invoice" }],
      empty: () => "No invoices yet.",
    }),
  );
  expect(out).toContain('data-slot="table-empty"');
  expect(out).toContain("No invoices yet.");
  expect(out).toContain("0 invoices");
  expect(out).not.toContain('data-slot="pagination"');
});

test("the code field splits its slots into groups of three", async () => {
  const out = await render(() => h(OtpField, { label: "Code", length: 6 }));
  expect(out.match(/data-slot="otp-input-slot"/g)).toHaveLength(6);
  expect(out.match(/data-slot="otp-input-separator"/g)).toHaveLength(1);
});

test("pagination collapses a long range around the current page", async () => {
  const out = await render(() =>
    h(Pagination, { pageCount: 20, defaultPage: 10 }),
  );
  expect(out).toContain('aria-label="Pages"');
  expect(out.match(/data-slot="pagination-ellipsis"/g)).toHaveLength(2);
  expect(out).toContain(">10<");
  expect(out).not.toContain(">15<");
});

test("a closed dialog renders only its trigger", async () => {
  const out = await render(() =>
    h(Dialog, {
      trigger: "Delete",
      variant: "danger",
      title: "Delete the invoice?",
    }),
  );
  expect(out).toContain('data-variant="danger"');
  expect(out).toContain("Delete");
  expect(out).not.toContain("Delete the invoice?");
});

test("a dialog with no trigger renders no button", async () => {
  const out = await render(() => h(Dialog, { title: "Delete the invoice?" }));
  expect(out).not.toContain("<button");
});

test("a named slot fills the prop of its name, unless the slot is empty", async () => {
  const stat = (delta: () => VNodeChild) =>
    render(() =>
      h(Stat, { label: "Films" }, { value: () => h("b", "10"), delta }),
    );
  const filled = await stat(() => "+2");
  expect(filled).toContain("<b>10</b>");
  expect(filled).toContain("stat-delta");
  // A template renders a false v-if as a comment.
  expect(await stat(() => createCommentVNode("v-if"))).not.toContain(
    "stat-delta",
  );
});

test("a list detail shows the selected item and marks it current", async () => {
  const items = [
    { id: "a", name: "Alpha" },
    { id: "b", name: "Beta" },
  ];
  const view = (selected?: string) =>
    render(() =>
      h(ListDetail<(typeof items)[number]>, {
        items,
        selected,
        itemKey: (item) => item.id,
        label: (item) => item.name,
        detail: (item) => h("p", `Detail ${item.name}`),
      }),
    );
  const none = await view();
  expect(none).toContain("Nothing selected");
  expect(none).not.toContain("data-selected");
  const beta = await view("b");
  expect(beta).toContain('aria-current="true"');
  expect(beta).toContain("Detail Beta");
  expect(beta).toContain("data-selected");
});
