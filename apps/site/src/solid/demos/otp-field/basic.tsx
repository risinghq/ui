import { OtpField } from "@risinghq/ui/solid/otp-field";

export default function Basic() {
  return (
    <OtpField
      label="Verification code"
      name="code"
      description="We sent a 6-digit code to your phone."
    />
  );
}
