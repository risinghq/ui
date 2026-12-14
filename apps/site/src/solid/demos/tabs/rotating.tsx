import { Tabs } from "@risinghq/ui/solid/disclosure";

export default function Rotating() {
  return (
    <Tabs
      label="How it works"
      interval={4000}
      items={[
        {
          value: "write",
          label: "Write",
          content: "Draft the page in markup.",
        },
        { value: "theme", label: "Theme", content: "Pick a brand's tokens." },
        { value: "ship", label: "Ship", content: "Build it to static files." },
      ]}
    />
  );
}
