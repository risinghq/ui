import { PointList } from "@risinghq/ui/solid/elements";
import { FileText, GitPullRequest, Inbox } from "lucide";

export default function Points() {
  return (
    <PointList
      columns={3}
      frame="rule"
      items={[
        {
          icon: Inbox,
          title: "Intake",
          text: "Sorts new requests and asks for what is missing.",
        },
        {
          icon: FileText,
          title: "Planning",
          text: "Turns a request into a short spec with its open questions.",
        },
        {
          icon: GitPullRequest,
          title: "Review",
          text: "Reads each change beside the request it came from.",
        },
      ]}
    />
  );
}
