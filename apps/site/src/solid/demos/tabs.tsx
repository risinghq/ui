import { Accordion, Tabs } from "@risinghq/ui/solid/disclosure";
import { Demo } from "@risinghq/ui/solid/docs";

export function Disclosure() {
  return (
    <Demo title="Tabs and accordion">
      <Tabs
        label="Settings"
        items={[
          {
            value: "account",
            label: "Account",
            content: "Your name, email and photo.",
          },
          {
            value: "password",
            label: "Password",
            content: "Choose a new password.",
          },
          {
            value: "billing",
            label: "Billing",
            content: "Your plan and invoices.",
          },
        ]}
      />
      <Accordion
        defaultValue={["shipping"]}
        items={[
          {
            value: "shipping",
            title: "How long does shipping take?",
            content: "Two to five working days.",
          },
          {
            value: "returns",
            title: "Can I return an order?",
            content: "Within 30 days, unused.",
          },
        ]}
      />
    </Demo>
  );
}
