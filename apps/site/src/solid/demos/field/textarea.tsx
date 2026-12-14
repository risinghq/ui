import { TextareaField } from "@risinghq/ui/solid/field";

export default function Textarea() {
  return (
    <TextareaField
      label="Bio"
      name="bio"
      placeholder="A line or two about you"
    />
  );
}
