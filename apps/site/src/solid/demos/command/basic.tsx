import { Command } from "@risinghq/ui/solid/command";

export default function Basic() {
  return (
    <Command
      label="Search commands"
      placeholder="Type a command"
      onAction={(value) => console.log(value)}
      items={[
        {
          type: "group",
          label: "Invoices",
          items: [
            { value: "new-invoice", label: "New invoice", shortcut: "mod+n" },
            { value: "export", label: "Export to CSV" },
          ],
        },
        { type: "separator" },
        {
          type: "group",
          label: "Settings",
          items: [{ value: "billing", label: "Billing", shortcut: "mod+b" }],
        },
      ]}
    />
  );
}
