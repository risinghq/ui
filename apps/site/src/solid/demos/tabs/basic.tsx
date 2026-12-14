import { Tabs } from "@risinghq/ui/solid/disclosure";

export default function Basic() {
  return (
    <Tabs
      label="Settings"
      items={[
        { value: "account", label: "Account", content: "Your name and email." },
        { value: "password", label: "Password", content: "A new password." },
        {
          value: "billing",
          label: "Billing",
          content: "Your plan and invoices.",
        },
      ]}
    />
  );
}
