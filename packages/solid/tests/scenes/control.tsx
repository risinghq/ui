import { createSignal } from "solid-js";

import { Accordion } from "../../src/accordion.tsx";
import { Checkbox, Switch } from "../../src/checkbox.tsx";
import {
  RadioGroup,
  SegmentedControl,
  Toggle,
  ToggleGroup,
} from "../../src/choice.tsx";
import { Collapsible, Tabs } from "../../src/disclosure.tsx";
import { TextField, TextareaField } from "../../src/field.tsx";
import { Select } from "../../src/select.tsx";

const PARTS = ["One", "Two", "Three"].map((label) => ({
  value: label,
  label,
  content: `${label} panel`,
}));

const TEAMS = [
  "ops",
  { type: "separator" as const },
  {
    type: "group" as const,
    label: "Product",
    items: [
      { value: "web", label: "Web" },
      { value: "old", label: "Old", disabled: true },
    ],
  },
];

/** A form that says what it would send. */
export function Sending() {
  const [log, setLog] = createSignal("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const sent = [...data].map(([name, value]) => `${name}=${value}`);
        setLog((all) => `${all}${sent.join("&")};`);
      }}
    >
      <TextField label="Email" name="email" defaultValue="a" />
      <TextareaField label="Note" name="note" defaultValue="b" rows={5} />
      <Checkbox name="terms" defaultChecked>
        Terms
      </Checkbox>
      <Switch name="news">News</Switch>
      <RadioGroup label="Size" name="size" options={["small", "large"]} />
      <Select label="Team" name="team" options={TEAMS} defaultValue="ops" />
      <SegmentedControl
        label="View"
        options={["list", "grid"]}
        defaultValue="list"
      />
      <button type="submit">Send</button>
      <button type="reset">Reset</button>
      <output>{log()}</output>
    </form>
  );
}

/** An owner who holds every value and takes no change. */
export function Refusing() {
  const [log, setLog] = createSignal("");
  const refuse = (next: string | boolean) => setLog((all) => `${all}${next},`);
  return (
    <main>
      <Checkbox checked={false} onCheckedChange={refuse}>
        On
      </Checkbox>
      <SegmentedControl
        label="View"
        options={["list", "grid"]}
        value="list"
        onValueChange={refuse}
      />
      <TextField label="Name" value="Ada" onValueChange={refuse} />
      <Select label="Team" options={TEAMS} value="ops" onValueChange={refuse} />
      <Toggle pressed={false} onPressedChange={refuse}>
        Bold
      </Toggle>
      <Tabs label="Parts" items={PARTS} value="One" onValueChange={refuse} />
      <output>{log()}</output>
    </main>
  );
}

/** An owner who holds every value and sets them all at once. */
export function Setting() {
  const [isSet, setIsSet] = createSignal(false);
  return (
    <main>
      <TextField
        label="Name"
        value={isSet() ? "Eva" : "Ada"}
        onValueChange={() => {}}
      />
      <Checkbox checked={isSet() ? true : "indeterminate"}>All</Checkbox>
      <RadioGroup
        label="Size"
        options={["small", "large"]}
        value={isSet() ? "large" : null}
      />
      <Select
        label="Team"
        placeholder="Pick a team"
        options={isSet() ? TEAMS : []}
        value={isSet() ? "web" : null}
      />
      <Collapsible title="More" open={isSet()}>
        Inside
      </Collapsible>
      <button type="button" onClick={() => setIsSet(true)}>
        Set
      </button>
    </main>
  );
}

/** Required fields, one with a description and messages of its own. */
export function Checking() {
  return (
    <form>
      <TextField label="Name" required defaultValue="Ada" />
      <TextField
        label="Email"
        type="email"
        required
        description="Work address"
        messages={{
          valueMissing: "Enter an email",
          typeMismatch: "Enter an email with an @",
        }}
      />
      <TextField
        label="City"
        required
        messages={{ valueMissing: "Enter a city" }}
      />
      <Select
        label="Team"
        placeholder="Pick a team"
        required
        options={TEAMS}
        messages={{ valueMissing: "A team is needed" }}
      />
      <button type="submit">Send</button>
    </form>
  );
}

export function Opening() {
  const [log, setLog] = createSignal("");
  const items = [
    {
      value: "a",
      title: "First",
      content: <button type="button">Inside</button>,
    },
    { value: "b", title: "Second", content: <p id="deep">Deep</p> },
  ];
  return (
    <main>
      <Accordion
        items={items}
        onValueChange={(open) => setLog((all) => `${all}${open.join()};`)}
      />
      <Collapsible title="More">
        <p id="hidden">Hidden</p>
      </Collapsible>
      <output>{log()}</output>
    </main>
  );
}

export function Moving() {
  const [log, setLog] = createSignal("");
  const marks = ["Bold", "Italic", "Code"].map((label) => ({
    value: label,
    label,
    disabled: label === "Italic",
  }));
  return (
    <main>
      <Tabs label="Parts" items={PARTS} />
      <ToggleGroup
        label="Marks"
        items={marks}
        onValueChange={(pressed) => setLog(pressed.join())}
      />
      <output>{log()}</output>
    </main>
  );
}
