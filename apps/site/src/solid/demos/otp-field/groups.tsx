import { OtpField } from "@risinghq/ui/solid/otp-field";

export default function Groups() {
  return (
    <OtpField
      label="Recovery code"
      name="recovery"
      length={8}
      group={4}
      pattern="alphanumeric"
    />
  );
}
