import { PasswordField } from "@risinghq/ui/solid/password-field";

export default function Basic() {
  return (
    <PasswordField
      label="Password"
      name="password"
      description="At least 12 characters."
    />
  );
}
