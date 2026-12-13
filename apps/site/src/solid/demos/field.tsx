import { Demo } from "@risinghq/ui/solid/docs";
import { TextareaField, TextField } from "@risinghq/ui/solid/field";
import { Form } from "@risinghq/ui/solid/layout";

export function Fields() {
  return (
    <Demo title="Field, input and textarea">
      <Form onSubmit={(event) => event.preventDefault()}>
        <TextField
          label="Name"
          name="name"
          placeholder="Ada Lovelace"
          description="Shown on your public profile."
        />
        <TextField
          label="Email"
          name="email"
          value="ada@"
          error="Enter a full email address."
        />
        <TextareaField
          label="Bio"
          name="bio"
          placeholder="A line or two about you"
        />
      </Form>
    </Demo>
  );
}
