import { createRawSnippet, type Component } from "svelte";
import { render } from "svelte/server";
import { expect, test } from "vitest";

import { ListDetail } from "../src/blocks.ts";
import { Button } from "../src/button.ts";
import { DataTable } from "../src/data-table.ts";
import { DocsPage } from "../src/docs.ts";
import { Badge, Breadcrumbs, Snippet, Stat } from "../src/elements.ts";
import { TextField } from "../src/field.ts";
import { OtpField } from "../src/otp-field.ts";
import { Dialog } from "../src/overlay.ts";
import { Pagination } from "../src/pagination.ts";

/** Server markup without Svelte's hydration markers. */
function html<P extends Record<string, unknown>>(
  component: Component<P>,
  props: NoInfer<P>,
) {
  return render(component, { props }).body.replaceAll(/<!--.*?-->/g, "");
}

/** A snippet that renders one fixed element. */
const markup = (source: string) =>
  createRawSnippet(() => ({ render: () => source }));

test("a secondary, medium button carries no variant or size attribute", () => {
  const cancel = html(Button, {
    variant: "secondary",
    children: markup("<span>Cancel</span>"),
  });
  const save = html(Button, {
    variant: "primary",
    size: "sm",
    class: "wide",
    children: markup("<span>Save</span>"),
  });
  expect(cancel).not.toMatch(/data-variant|data-size/);
  expect(save).toMatch(/data-variant="primary"/);
  expect(save).toMatch(/data-size="sm"/);
  expect(save).toContain("wide");
});

test("renders the element markup elements.css keys on", () => {
  expect(
    html(Badge, { tone: "neutral", children: markup("<b>Draft</b>") }),
  ).toBe('<span data-slot="badge"><b>Draft</b></span>');
  expect(html(Badge, { tone: "success" })).toContain('data-tone="success"');
  expect(html(Stat, { label: "Revenue", value: "$10" })).not.toContain(
    "stat-delta",
  );
  const crumbs = html(Breadcrumbs, {
    items: [
      { label: "Billing", href: "/billing" },
      { label: "Invoices", href: "/invoices" },
    ],
  });
  expect(crumbs).toContain('<a href="/billing">');
  expect(crumbs).toContain('<a href="/invoices" aria-current="page">');
  expect(html(Snippet, { code: "bun add x", class: "cmd" })).toContain(
    "<code>bun add x</code>",
  );
});

test("a field with an error shows it and marks the field invalid", () => {
  const out = html(TextField, {
    label: "Email",
    name: "email",
    error: "Enter an email",
  });
  expect(out).toContain("Email");
  expect(out).toContain("Enter an email");
  expect(out).toMatch(/data-invalid/);
});

type Row = { id: string; amount: number };
const ROWS: Row[] = Array.from({ length: 12 }, (_, i) => ({
  id: `INV-${i + 1}`,
  amount: (i * 7) % 12,
}));

test("the data table sorts every row, then shows the first page", () => {
  const out = html(DataTable<Row>, {
    rows: ROWS,
    label: "Invoices",
    rowKey: (row: Row) => row.id,
    pageSize: 5,
    defaultSort: { key: "amount", dir: "descending" },
    columns: [
      { key: "id", header: "Invoice" },
      { key: "amount", header: "Amount", sort: true, align: "end" },
    ],
  });
  const amounts = [...out.matchAll(/<td data-align="end">(\d+)<\/td>/g)].map(
    (m) => Number(m[1]),
  );
  expect(amounts).toEqual([11, 10, 9, 8, 7]);
  expect(out).toContain("1–5 of 12");
  expect(out).toContain('aria-sort="descending"');
  expect(out).toContain('data-slot="pagination"');
});

test("the data table shows its empty line when no row is left", () => {
  const out = html(DataTable<Row>, {
    rows: [],
    label: "Invoices",
    rowKey: (row: Row) => row.id,
    columns: [{ key: "id", header: "Invoice" }],
    empty: markup("<span>No invoices yet.</span>"),
  });
  expect(out).toContain('data-slot="table-empty"');
  expect(out).toContain("No invoices yet.");
  expect(out).toContain("0 invoices");
  expect(out).not.toContain('data-slot="pagination"');
});

test("the code field splits its slots into groups of three", () => {
  const out = html(OtpField, { label: "Code", length: 6 });
  expect(out.match(/data-slot="otp-input-slot"/g)).toHaveLength(6);
  expect(out.match(/data-slot="otp-input-separator"/g)).toHaveLength(1);
});

test("pagination collapses a long range around the current page", () => {
  const out = html(Pagination, { pageCount: 20, defaultPage: 10 });
  expect(out).toContain('aria-label="Pages"');
  expect(out.match(/data-slot="pagination-ellipsis"/g)).toHaveLength(2);
  expect(out).toContain(">10<");
  expect(out).not.toContain(">15<");
});

test("a closed dialog renders only its trigger", () => {
  const out = html(Dialog, {
    trigger: "Delete",
    variant: "danger",
    title: "Delete the invoice?",
  });
  expect(out).toContain('data-variant="danger"');
  expect(out).toContain("Delete");
  expect(out).not.toContain("Delete the invoice?");
});

test("a docs page shows its contents column from two headings", () => {
  const page = (headings: { depth: number; slug: string; text: string }[]) =>
    html(DocsPage, {
      group: "Start",
      title: "Install",
      headings,
      children: markup("<p>Body</p>"),
    });
  const one = [{ depth: 2, slug: "a", text: "A" }];
  expect(page(one)).not.toContain("doc-toc");
  const two = [...one, { depth: 3, slug: "b", text: "B" }];
  expect(page(two)).toContain('<li data-level="3"><a href="#b">B</a></li>');
});

test("a list detail shows the selected item and marks it current", () => {
  type Item = { id: string; name: string };
  const items: Item[] = [
    { id: "a", name: "Alpha" },
    { id: "b", name: "Beta" },
  ];
  const view = (selected?: string) =>
    html(ListDetail<Item>, {
      items,
      selected,
      itemKey: (item: Item) => item.id,
      label: createRawSnippet((item: () => Item) => ({
        render: () => `<b>${item().name}</b>`,
      })),
      detail: createRawSnippet((item: () => Item) => ({
        render: () => `<p>Detail ${item().name}</p>`,
      })),
    });
  const none = view();
  expect(none).toContain("Nothing selected");
  expect(none).not.toContain("data-selected");
  const beta = view("b");
  expect(beta).toContain('aria-current="true"');
  expect(beta).toContain("Detail Beta");
  expect(beta).toContain("data-selected");
});
