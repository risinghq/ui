import { Checkbox } from "@risinghq/ui/solid/checkbox";

export default function Basic() {
  return (
    <div class="ui-stack">
      <Checkbox defaultChecked>Email me a weekly summary</Checkbox>
      <Checkbox>Email me when someone mentions me</Checkbox>
      <Checkbox disabled>Text me about outages</Checkbox>
    </div>
  );
}
