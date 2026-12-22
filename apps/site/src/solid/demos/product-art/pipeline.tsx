import { Pipeline } from "@risinghq/ui/solid/art";
import { FileText, GitPullRequest, Inbox, MousePointer2 } from "lucide";

export default function Steps() {
  return (
    <Pipeline
      steps={[
        { label: "Intake", icon: Inbox },
        { label: "Plan", icon: FileText },
        { label: "Build", icon: MousePointer2 },
        { label: "Review", icon: GitPullRequest },
      ]}
    />
  );
}
