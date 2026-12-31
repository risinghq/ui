export type Invoice = {
  id: string;
  customer: string;
  status: "Paid" | "Due" | "Overdue";
  amount: number;
};

const customers = [
  "Acme",
  "Globex",
  "Initech",
  "Umbrella",
  "Hooli",
  "Stark",
  "Wayne",
];
const statuses: Invoice["status"][] = [
  "Paid",
  "Due",
  "Paid",
  "Overdue",
  "Paid",
];

export const invoices: Invoice[] = Array.from({ length: 18 }, (_, i) => ({
  id: `INV-${String(1040 + i)}`,
  customer: customers[i % customers.length]!,
  status: statuses[i % statuses.length]!,
  amount: 120 + ((i * 373) % 2400),
}));

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
