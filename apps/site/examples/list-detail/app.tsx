import { ListDetail } from "@risinghq/ui/solid/blocks";
import { DescriptionList, Status } from "@risinghq/ui/solid/elements";
import { PageHeader, SectionHeader } from "@risinghq/ui/solid/layout";
import { render } from "@solidjs/web";

import { Frame } from "../frame.tsx";

type Customer = {
  id: string;
  name: string;
  email: string;
  plan: string;
  open: string;
  status: "Active" | "Late";
};

const CUSTOMERS: Customer[] = [
  {
    id: "nw",
    name: "Northwind",
    email: "billing@northwind.test",
    plan: "Team",
    open: "$0",
    status: "Active",
  },
  {
    id: "gx",
    name: "Globex",
    email: "ap@globex.test",
    plan: "Business",
    open: "$1,850",
    status: "Active",
  },
  {
    id: "it",
    name: "Initech",
    email: "finance@initech.test",
    plan: "Team",
    open: "$9,600",
    status: "Late",
  },
  {
    id: "um",
    name: "Umbrella",
    email: "accounts@umbrella.test",
    plan: "Starter",
    open: "$0",
    status: "Active",
  },
];

const detail = (c: Customer) => (
  <div class="ui-stack">
    <SectionHeader
      title={c.name}
      description={c.email}
      actions={
        <Status tone={c.status === "Late" ? "danger" : "success"}>
          {c.status}
        </Status>
      }
    />
    <DescriptionList
      items={[
        { term: "Plan", detail: c.plan },
        { term: "Open balance", detail: c.open },
      ]}
    />
  </div>
);

function App() {
  return (
    <Frame current="Customers">
      <PageHeader
        title="Customers"
        description="Pick one to see its account."
      />
      <ListDetail
        items={CUSTOMERS}
        itemKey={(c) => c.id}
        label={(c) => c.name}
        meta={(c) => c.email}
        selected="nw"
        detail={detail}
      />
    </Frame>
  );
}

render(() => <App />, document.body);
