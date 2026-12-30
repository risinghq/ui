import { Switch } from "@risinghq/ui/solid/checkbox";

export default function Basic() {
  return (
    <div class="ui-stack">
      <Switch defaultChecked>Reduce motion</Switch>
      <Switch>Compact rows</Switch>
      <Switch disabled>Beta features</Switch>
    </div>
  );
}
