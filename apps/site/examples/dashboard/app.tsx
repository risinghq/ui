import { Dashboard } from "@risinghq/ui/solid/blocks";
import { Button } from "@risinghq/ui/solid/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Status,
  Table,
} from "@risinghq/ui/solid/elements";
import { render } from "@solidjs/web";
import { For } from "solid-js";

import { Frame } from "../frame.tsx";

const INVOICES = [
  { id: "INV-2041", customer: "Northwind", amount: "$4,200", status: "Paid" },
  { id: "INV-2040", customer: "Globex", amount: "$1,850", status: "Pending" },
  { id: "INV-2039", customer: "Initech", amount: "$9,600", status: "Overdue" },
  { id: "INV-2038", customer: "Umbrella", amount: "$720", status: "Paid" },
] as const;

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
          { label: "Revenue", value: "$48,210", delta: "+12.4%", trend: "up" },
          { label: "Invoices sent", value: "182", delta: "+8", trend: "up" },
          { label: "Overdue", value: "$9,600", delta: "+2", trend: "down" },
          { label: "Days to pay", value: "11.2" },
        ]}
      >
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
