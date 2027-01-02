import { Dashboard } from "@risinghq/ui/solid/blocks";
import { Button } from "@risinghq/ui/solid/button";
import { LineChart, Sparkline } from "@risinghq/ui/solid/chart";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Status,
  Table,
} from "@risinghq/ui/solid/elements";
import { render } from "@solidjs/web";
import { CircleAlert, Clock, CreditCard, Send } from "lucide";
import { For } from "solid-js";

import { Frame } from "../frame.tsx";

const INVOICES = [
  { id: "INV-2041", customer: "Northwind", amount: "$4,200", status: "Paid" },
  { id: "INV-2040", customer: "Globex", amount: "$1,850", status: "Pending" },
  { id: "INV-2039", customer: "Initech", amount: "$9,600", status: "Overdue" },
  { id: "INV-2038", customer: "Umbrella", amount: "$720", status: "Paid" },
] as const;

const WEEKS = [
  "Oct 20",
  "Oct 27",
  "Nov 3",
  "Nov 10",
  "Nov 17",
  "Nov 24",
  "Dec 1",
  "Dec 8",
];

const TONE = {
  Paid: "success",
  Pending: "warning",
  Overdue: "danger",
} as const;

function App() {
  return (
    <Frame current="Overview">
      <Dashboard
        title="Overview"
        description="Revenue and invoices for December."
        actions={
          <>
            <Button>Export</Button>
            <Button variant="primary">New invoice</Button>
          </>
        }
        stats={[
          {
            icon: CreditCard,
            hue: "blue",
            label: "Revenue",
            value: "$48,210",
            delta: "+12.4%",
            trend: "up",
            note: "$42,890 last month",
            chart: <Sparkline values={[31, 33, 32, 36, 38, 41, 44, 48]} />,
          },
          {
            icon: Send,
            hue: "purple",
            label: "Invoices sent",
            value: "182",
            delta: "+8",
            trend: "up",
            note: "174 last month",
            chart: (
              <Sparkline kind="bar" values={[18, 22, 19, 25, 24, 28, 26, 30]} />
            ),
          },
          {
            icon: CircleAlert,
            hue: "orange",
            label: "Overdue",
            value: "$9,600",
            delta: "+2",
            trend: "down",
            note: "3 invoices past their date",
          },
          {
            icon: Clock,
            hue: "green",
            label: "Days to pay",
            value: "11.2",
            note: "From sent to paid",
          },
        ]}
      >
        <Card>
          <CardContent>
            <LineChart
              area
              title="Revenue"
              description="Paid invoices by week, in thousands."
              labels={WEEKS}
              series={[
                {
                  name: "2026",
                  values: [8.1, 9.4, 8.8, 11.2, 10.6, 12.9, 12.1, 14.3],
                },
                {
                  name: "2025",
                  values: [6.2, 7.0, 6.6, 7.9, 8.4, 8.1, 9.0, 9.6],
                },
              ]}
              highlight="2026"
              unit="$"
              decimals={1}
              zero
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle level={2}>Recent invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                <For each={INVOICES}>
                  {(row) => (
                    <tr>
                      <td>{row.id}</td>
                      <td>{row.customer}</td>
                      <td>
                        <Status tone={TONE[row.status]}>{row.status}</Status>
                      </td>
                      <td>{row.amount}</td>
                    </tr>
                  )}
                </For>
              </tbody>
            </Table>
          </CardContent>
        </Card>
      </Dashboard>
    </Frame>
  );
}

render(() => <App />, document.body);
