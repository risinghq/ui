import { Button } from "@risinghq/ui/solid/button";
import { Stepper } from "@risinghq/ui/solid/stepper";
import { createSignal } from "solid-js";

export default function Basic() {
  const [sent, setSent] = createSignal(false);
  return (
    <Stepper
      label="Import contacts"
      steps={[
        {
          value: "file",
          title: "File",
          description: "CSV or Excel",
          content: <p>Choose the file that holds your contacts.</p>,
        },
        {
          value: "columns",
          title: "Columns",
          description: "Names and emails",
          content: <p>Match each column to a field.</p>,
        },
        {
          value: "review",
          title: "Review",
          description: "Before it runs",
          content: (
            <p>
              {sent() ? "The import is running." : "128 contacts are ready."}
            </p>
          ),
        },
      ]}
      finish={
        <Button
          variant="primary"
          disabled={sent()}
          onClick={() => setSent(true)}
        >
          Import
        </Button>
      }
    />
  );
}
