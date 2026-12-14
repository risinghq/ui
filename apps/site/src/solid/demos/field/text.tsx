import { TextField } from "@risinghq/ui/solid/field";

export default function Text() {
  return (
    <TextField
      label="Name"
      name="name"
      placeholder="Ada Lovelace"
      description="Shown on your public profile."
    />
  );
}
