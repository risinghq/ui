import { SettingsPage, SettingsSection } from "@risinghq/ui/solid/blocks";
import { Button } from "@risinghq/ui/solid/button";
import { Switch } from "@risinghq/ui/solid/checkbox";
import { TextField } from "@risinghq/ui/solid/field";
import { render } from "@solidjs/web";

import { Frame } from "../frame.tsx";

const save = (event: SubmitEvent) => event.preventDefault();

function App() {
  return (
    <Frame current="Settings">
      <SettingsPage
        title="Settings"
        description="Your team's name, address and notices."
        nav={[
          { label: "General", href: "#general" },
          { label: "Notifications", href: "#notifications" },
          { label: "Danger zone", href: "#danger" },
        ]}
      >
        <SettingsSection
          id="general"
          title="Team name"
          description="Shown on every invoice and in the sidebar."
          hint="Up to 32 characters."
          action={
            <Button type="submit" variant="primary" size="sm">
              Save
            </Button>
          }
          onSubmit={save}
        >
          <TextField name="team" aria-label="Team name" value="Acme" />
        </SettingsSection>
        <SettingsSection
          id="notifications"
          title="Notifications"
          description="Email the team when an invoice changes."
          action={
            <Button type="submit" variant="primary" size="sm">
              Save
            </Button>
          }
          onSubmit={save}
        >
          <Switch defaultChecked>Invoice paid</Switch>
          <Switch defaultChecked>Invoice overdue</Switch>
          <Switch>Weekly summary</Switch>
        </SettingsSection>
        <SettingsSection
          id="danger"
          title="Delete team"
          description="Removes the team, its invoices and its customers."
          hint="This cannot be undone."
          action={
            <Button type="submit" variant="danger" size="sm">
              Delete team
            </Button>
          }
          onSubmit={save}
        />
      </SettingsPage>
    </Frame>
  );
}

render(() => <App />, document.body);
