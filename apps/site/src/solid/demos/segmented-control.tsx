import {
  SegmentedControl,
  Toggle,
  ToggleGroup,
} from "@risinghq/ui/solid/choice";
import { Demo } from "@risinghq/ui/solid/docs";
import { Toolbar } from "@risinghq/ui/solid/layout";

export function Choices() {
  return (
    <Demo title="Segmented control and toggle">
      <SegmentedControl
        label="View"
        defaultValue="list"
        options={[
          { value: "list", label: "List" },
          { value: "board", label: "Board" },
          { value: "calendar", label: "Calendar" },
        ]}
      />
      <Toolbar>
        <Toggle defaultPressed>Pinned</Toggle>
        <ToggleGroup
          label="Text style"
          multiple
          items={[
            { value: "bold", label: <b>B</b>, "aria-label": "Bold" },
            { value: "italic", label: <i>I</i>, "aria-label": "Italic" },
            { value: "underline", label: <u>U</u>, "aria-label": "Underline" },
          ]}
        />
      </Toolbar>
    </Demo>
  );
}
