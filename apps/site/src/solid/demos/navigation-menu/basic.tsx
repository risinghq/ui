import { NavigationMenu } from "@risinghq/ui/solid/navigation-menu";

export default function Basic() {
  return (
    <NavigationMenu
      label="Main"
      items={[
        {
          label: "Product",
          links: [
            {
              label: "Invoices",
              href: "#invoices",
              description: "Bill customers and track what they owe.",
            },
            {
              label: "Payroll",
              href: "#payroll",
              description: "Pay the team on the same day every month.",
            },
            {
              label: "Reports",
              href: "#reports",
              description: "Cash, margins and taxes on one page.",
            },
          ],
        },
        {
          label: "Resources",
          links: [
            { label: "Guides", href: "#guides" },
            { label: "Changelog", href: "#changelog" },
            { label: "Status", href: "#status" },
          ],
        },
        { label: "Pricing", href: "#pricing", current: true },
      ]}
    />
  );
}
