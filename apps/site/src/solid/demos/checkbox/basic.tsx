import { Checkbox } from "@risinghq/ui/solid/checkbox";

export default function Basic() {
  return (
    <div class="ui-stack">
      <Checkbox defaultChecked>Email me a weekly summary</Checkbox>
      <Checkbox>
        Email me when <strong>someone mentions me</strong>
      </Checkbox>
      <Checkbox disabled>Text me about outages</Checkbox>
    </div>
  );
}
