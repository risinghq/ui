import { Button } from "@risinghq/ui/solid/button";
import { TextField } from "@risinghq/ui/solid/field";
import { Form } from "@risinghq/ui/solid/layout";
import { Select } from "@risinghq/ui/solid/select";
import { Show, createSignal } from "solid-js";

import "./contact.css";

const volumes = [
  "Under 100,000",
  "100,000 to 1 million",
  "1 to 10 million",
  "Over 10 million",
];

/** The sales form. This is a demo, so it keeps what is typed in the page. */
export function Contact() {
  const [sent, setSent] = createSignal(false);
  return (
    <Show
      when={!sent()}
      fallback={
        <div
          class="contact-sent"
          role="status"
          tabindex="-1"
          ref={(el) => queueMicrotask(() => el.focus())}
        >
          <h2 data-slot="heading" data-size="item">
            That is the whole form
          </h2>
          <p>Tamber is a demo, so nothing was sent and nothing was kept.</p>
          <Button onClick={() => setSent(false)}>Fill it in again</Button>
        </div>
      }
    >
      <Form
        class="contact-form"
        onSubmit={(event) => {
          event.preventDefault();
          setSent(true);
        }}
        actions={
          <Button type="submit" variant="primary" size="lg">
            Submit
          </Button>
        }
      >
        <div class="contact-pair">
          <TextField
            label="First name"
            name="first"
            autocomplete="given-name"
            required
          />
          <TextField
            label="Last name"
            name="last"
            autocomplete="family-name"
            required
          />
        </div>
        <TextField
          label="Company"
          name="company"
          autocomplete="organization"
          required
        />
        <TextField
          label="Work email"
          name="email"
          type="email"
          autocomplete="email"
          required
        />
        <Select
          label="Card charges a month"
          name="volume"
          options={volumes}
          placeholder="Pick a range"
        />
        <TextField label="How did you hear about us?" name="source" />
        <p class="contact-note">This is a demo. Nothing you type is sent.</p>
      </Form>
    </Show>
  );
}
