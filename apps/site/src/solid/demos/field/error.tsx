import { TextField } from "@risinghq/ui/solid/field";

export default function Error() {
  return (
    <TextField
      label="Email"
      name="email"
      value="ada@"
      error="Enter a full email address."
    />
  );
}
