import { Button } from "@risinghq/ui/solid/button";
import { TextField, TextareaField } from "@risinghq/ui/solid/field";
import { Form } from "@risinghq/ui/solid/layout";
import { Dialog } from "@risinghq/ui/solid/overlay";
import { Select } from "@risinghq/ui/solid/select";
import { Show, createSignal } from "solid-js";

const volumes = [
  "Under 1M pages a month",
  "1M to 10M",
  "10M to 100M",
  "Over 100M",
];

/** The sales form in a dialog. Kiln has no sales team, and it says so. */
export function ContactSales(props: { variant?: "primary" | "secondary" }) {
  const [sent, setSent] = createSignal(false);
  return (
    <Dialog
      trigger="Contact sales"
      variant={props.variant ?? "secondary"}
      title="Talk to sales"
      description="Tell us what you crawl and we will reply within a day."
      onOpenChange={(open: boolean) => open || setSent(false)}
    >
      <Form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(true);
        }}
        actions={
          <Button type="submit" variant="primary">
            Send
          </Button>
        }
      >
        <TextField label="Name" name="name" autocomplete="name" required />
        <TextField
          label="Work email"
          name="email"
          type="email"
          autocomplete="email"
          required
        />
        <Select
          label="Monthly volume"
          name="volume"
          options={volumes}
          placeholder="Pick a volume"
        />
        <TextareaField label="What do you need?" name="message" />
        <p role="status">
          <Show when={sent()}>This is a demo, so nothing was sent.</Show>
        </p>
      </Form>
    </Dialog>
  );
}
