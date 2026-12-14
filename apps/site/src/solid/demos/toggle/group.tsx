import { ToggleGroup } from "@risinghq/ui/solid/choice";

export default function Group() {
  return (
    <ToggleGroup
      label="Text style"
      multiple
      items={[
        { value: "bold", label: <b>B</b>, "aria-label": "Bold" },
        { value: "italic", label: <i>I</i>, "aria-label": "Italic" },
        { value: "underline", label: <u>U</u>, "aria-label": "Underline" },
      ]}
    />
  );
}
