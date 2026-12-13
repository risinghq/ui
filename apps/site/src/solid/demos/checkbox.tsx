import { Checkbox, Switch } from "@risinghq/ui/solid/checkbox";
import { RadioGroup } from "@risinghq/ui/solid/choice";
import { Demo } from "@risinghq/ui/solid/docs";

export function Toggles() {
  return (
    <Demo title="Checkbox, radio and switch">
      <Checkbox defaultChecked>Email me a weekly summary</Checkbox>
      <Switch defaultChecked>Reduce motion</Switch>
      <RadioGroup
        label="Shipping"
        name="shipping"
        defaultValue="standard"
        options={[
          { value: "standard", label: "Standard" },
          { value: "express", label: "Express" },
          { value: "overnight", label: "Overnight" },
        ]}
      />
    </Demo>
  );
}
