import { Check, Close, Plus } from "@risinghq/ui/solid/icons";
import { Timeline } from "@risinghq/ui/solid/timeline";

export default function Icons() {
  return (
    <Timeline
      label="Pull request"
      items={[
        {
          title: "Opened",
          date: "2026-03-14T09:30Z",
          when: "Two hours ago",
          icon: <Plus />,
        },
        {
          title: "Checks failed",
          date: "2026-03-14T09:36Z",
          when: "Two hours ago",
          icon: <Close />,
          description: "One test timed out.",
        },
        {
          title: "Merged",
          date: "2026-03-14T11:20Z",
          when: "Ten minutes ago",
          icon: <Check />,
          status: "complete",
        },
      ]}
    />
  );
}
