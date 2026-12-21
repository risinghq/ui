import { Stepper } from "@risinghq/ui/solid/stepper";

export default function Vertical() {
  return (
    <Stepper
      label="Set up the project"
      orientation="vertical"
      linear={false}
      defaultValue="domain"
      steps={[
        {
          value: "repo",
          title: "Connect a repository",
          description: "GitHub or GitLab",
        },
        {
          value: "domain",
          title: "Add a domain",
          description: "Point its records at us",
        },
        { value: "team", title: "Invite the team" },
        { value: "billing", title: "Billing", disabled: true },
      ]}
    />
  );
}
