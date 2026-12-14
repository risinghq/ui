import { FileDrop } from "@risinghq/ui/solid/file-drop";

export default function Basic() {
  return (
    <FileDrop
      label="Attachments"
      name="attachments"
      multiple
      accept={["application/pdf", "image/png"]}
      maxSize={5_000_000}
      hint="PDF or PNG, up to 5 MB each"
    />
  );
}
