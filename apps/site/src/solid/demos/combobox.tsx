import { Combobox } from "@risinghq/ui/solid/combobox";
import { Command } from "@risinghq/ui/solid/command";
import { Demo } from "@risinghq/ui/solid/docs";

const FRAMEWORKS = [
  "Astro",
  "Next.js",
  "Nuxt",
  "Remix",
  "SolidStart",
  "SvelteKit",
];

export function Search() {
  return (
    <Demo title="Combobox and command">
      <Combobox
        label="Framework"
        placeholder="Pick a framework"
        options={FRAMEWORKS}
        empty="No framework matches."
      />
      <Command
        label="Search commands"
        placeholder="Type a command"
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
    </Demo>
  );
}
