// The live examples on the component pages, built from the kit's Solid
// components.

import { Avatar } from "@risinghq/ui/solid/avatar";
import { Button } from "@risinghq/ui/solid/button";
import { Carousel } from "@risinghq/ui/solid/carousel";
import { Checkbox, Switch } from "@risinghq/ui/solid/checkbox";
import {
  RadioGroup,
  SegmentedControl,
  Toggle,
  ToggleGroup,
} from "@risinghq/ui/solid/choice";
import { Combobox } from "@risinghq/ui/solid/combobox";
import { Command } from "@risinghq/ui/solid/command";
import { Accordion, Collapsible, Tabs } from "@risinghq/ui/solid/disclosure";
import { Demo } from "@risinghq/ui/solid/docs";
import {
  Card,
  CardDescription,
  CardTitle,
  DescriptionList,
  Table,
} from "@risinghq/ui/solid/elements";
import { TextareaField, TextField } from "@risinghq/ui/solid/field";
import { Form, Toolbar } from "@risinghq/ui/solid/layout";
import { Menu } from "@risinghq/ui/solid/menu";
import { PolaroidStack, WordRotator } from "@risinghq/ui/solid/motifs";
import {
  Dialog,
  DialogClose,
  Drawer,
  DrawerClose,
  HoverCard,
  Popover,
  Toaster,
  Tooltip,
  toast,
} from "@risinghq/ui/solid/overlay";
import { Pagination } from "@risinghq/ui/solid/pagination";
import { Meter, Progress, Slider } from "@risinghq/ui/solid/range";
import { ScrollArea } from "@risinghq/ui/solid/scroll-area";
import { Select } from "@risinghq/ui/solid/select";
import { For } from "solid-js";

const ROLES = ["Owner", "Admin", "Member", "Viewer"];
const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Mary Kenneth"];

export function Overlays() {
  return (
    <Demo title="Dialog, drawer, popover, tooltip and toast">
      <Toolbar>
        <Dialog
          trigger="Open dialog"
          title="Share link"
          description="Anyone with this link can view the project."
          actions={<DialogClose data-variant="primary">Done</DialogClose>}
        >
          <TextField label="Link" readonly value="https://ui.rising.sh/p/q3" />
        </Dialog>
        <Drawer
          trigger="Open drawer"
          title="Filters"
          description="Narrow the list to what you need."
          actions={<DrawerClose data-variant="primary">Apply</DrawerClose>}
        >
          <TextField label="Search" placeholder="Name or email" />
        </Drawer>
        <Popover
          trigger="Popover"
          title="Notifications"
          description="You are up to date. New mentions show here."
        />
        <Tooltip content="Saved two minutes ago">Hover me</Tooltip>
        <Button
          onClick={() =>
            toast("Event created", {
              description: "Friday at 10:00",
              action: { label: "Undo", onAction: () => {} },
            })
          }
        >
          Show toast
        </Button>
      </Toolbar>
      <Toaster />
    </Demo>
  );
}

export function Choosers() {
  return (
    <Demo title="Select and menu">
      <Select label="Role" placeholder="Choose a role" options={ROLES} />
      <Toolbar>
        <Menu
          label="Project"
          items={[
            {
              type: "group",
              label: "Project",
              items: [
                { value: "rename", label: "Rename", shortcut: "R" },
                { value: "duplicate", label: "Duplicate", shortcut: "D" },
              ],
            },
            { type: "separator" },
            { value: "archive", label: "Archive", destructive: true },
          ]}
        />
      </Toolbar>
    </Demo>
  );
}

export function Disclosure() {
  return (
    <Demo title="Tabs and accordion">
      <Tabs
        label="Settings"
        items={[
          {
            value: "account",
            label: "Account",
            content: "Your name, email and photo.",
          },
          {
            value: "password",
            label: "Password",
            content: "Choose a new password.",
          },
          {
            value: "billing",
            label: "Billing",
            content: "Your plan and invoices.",
          },
        ]}
      />
      <Accordion
        defaultValue={["shipping"]}
        items={[
          {
            value: "shipping",
            title: "How long does shipping take?",
            content: "Two to five working days.",
          },
          {
            value: "returns",
            title: "Can I return an order?",
            content: "Within 30 days, unused.",
          },
        ]}
      />
    </Demo>
  );
}

export function People() {
  return (
    <Demo title="Avatar, hover card and collapsible">
      <Toolbar>
        <For each={PEOPLE}>{(name) => <Avatar name={name} />}</For>
        <HoverCard trigger="@ada" href="#people">
          <strong>Ada Lovelace</strong>
          <p>Wrote the first published program, for the Analytical Engine.</p>
        </HoverCard>
      </Toolbar>
      <Collapsible title="Order 4189: 3 items">
        Linen shirt, canvas tote and wool socks.
      </Collapsible>
    </Demo>
  );
}

export function Buttons() {
  return (
    <Demo title="Button">
      <Toolbar>
        <Button variant="primary">Publish</Button>
        <Button>Save draft</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="danger">Delete</Button>
        <Button disabled>Disabled</Button>
      </Toolbar>
      <Toolbar>
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
      </Toolbar>
    </Demo>
  );
}

export function Fields() {
  return (
    <Demo title="Field, input and textarea">
      <Form onSubmit={(event) => event.preventDefault()}>
        <TextField
          label="Name"
          name="name"
          placeholder="Ada Lovelace"
          description="Shown on your public profile."
        />
        <TextField
          label="Email"
          name="email"
          value="ada@"
          error="Enter a full email address."
        />
        <TextareaField
          label="Bio"
          name="bio"
          placeholder="A line or two about you"
        />
      </Form>
    </Demo>
  );
}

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

const FRAMEWORKS = [
  "Astro",
  "Next.js",
  "Nuxt",
  "Remix",
  "SolidStart",
  "SvelteKit",
];

export function Search() {
  return (
    <Demo title="Combobox and command">
      <Combobox
        label="Framework"
        placeholder="Pick a framework"
        options={FRAMEWORKS}
        empty="No framework matches."
      />
      <Command
        label="Search commands"
        placeholder="Type a command"
        items={[
          {
            type: "group",
            label: "Invoices",
            items: [
              { value: "new-invoice", label: "New invoice", shortcut: "mod+n" },
              { value: "export", label: "Export to CSV" },
            ],
          },
          { type: "separator" },
          {
            type: "group",
            label: "Settings",
            items: [{ value: "billing", label: "Billing", shortcut: "mod+b" }],
          },
        ]}
      />
    </Demo>
  );
}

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

export function Ranges() {
  return (
    <Demo title="Slider, progress and meter">
      <Slider label="Volume" defaultValue={40} />
      <Progress label="Exporting" value={60} />
      <Meter label="Storage used" value={68} />
    </Demo>
  );
}

export function Navigation() {
  return (
    <Demo title="Pagination and drawer">
      <Pagination pageCount={10} />
      <Toolbar>
        <Drawer
          trigger="Open drawer"
          title="Filters"
          description="Narrow the list by status and date."
          actions={<DrawerClose data-variant="primary">Apply</DrawerClose>}
        />
      </Toolbar>
    </Demo>
  );
}

const RELEASES = [
  [
    "v2.4.0",
    "Dec 2",
    "Tables keep their header row in view while they scroll.",
  ],
  ["v2.3.2", "Nov 21", "Toasts pause their timers while the window is hidden."],
  ["v2.3.1", "Nov 12", "Dialogs return focus to the button that opened them."],
  ["v2.3.0", "Oct 30", "Menus open on Arrow Down and skip disabled items."],
  ["v2.2.4", "Oct 18", "Sliders snap to the nearest step past either end."],
  ["v2.2.3", "Oct 6", "Date pickers keep the month when the locale changes."],
  [
    "v2.2.2",
    "Sep 24",
    "Tooltips wait a moment before moving to a new trigger.",
  ],
  ["v2.2.0", "Sep 9", "Comboboxes load their options while you type."],
] as const;

export function ScrollAreas() {
  return (
    <ScrollArea label="Release notes" height="16rem">
      <DescriptionList
        items={RELEASES.map(([version, date, text]) => ({
          term: `${version} · ${date}`,
          detail: text,
        }))}
      />
    </ScrollArea>
  );
}

const INVOICES = [
  ["INV-1042", "Northwind", "$1,200.00"],
  ["INV-1041", "Globex", "$860.00"],
  ["INV-1040", "Initech", "$310.50"],
  ["INV-1039", "Umbrella", "$2,045.00"],
  ["INV-1038", "Hooli", "$99.00"],
  ["INV-1037", "Stark", "$4,310.00"],
  ["INV-1036", "Wayne", "$725.25"],
  ["INV-1035", "Acme", "$1,080.00"],
  ["INV-1034", "Soylent", "$415.75"],
  ["INV-1033", "Cyberdyne", "$3,600.00"],
] as const;

export function ScrollTable() {
  return (
    <ScrollArea label="Invoices" height="13rem">
      <Table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Customer</th>
            <th data-align="end">Amount</th>
          </tr>
        </thead>
        <tbody>
          <For each={INVOICES}>
            {([id, customer, amount]) => (
              <tr>
                <td>{id}</td>
                <td>{customer}</td>
                <td data-align="end">{amount}</td>
              </tr>
            )}
          </For>
        </tbody>
      </Table>
    </ScrollArea>
  );
}

const PLANS = [
  ["Starter", "One project and a shared inbox."],
  ["Team", "Ten projects, roles and an audit log."],
  ["Business", "Single sign-on and a support line."],
  ["Enterprise", "Your own region and a named engineer."],
] as const;

export function Carousels() {
  return (
    <Carousel
      label="Plans"
      slides={PLANS.map(([name, text]) => ({
        label: name,
        content: (
          <Card>
            <CardTitle>{name}</CardTitle>
            <CardDescription>{text}</CardDescription>
          </Card>
        ),
      }))}
    />
  );
}

export function Rotators() {
  return (
    <p style={{ "font-size": "var(--text-xl)", margin: 0 }}>
      One kit for{" "}
      <strong>
        <WordRotator words={["schools", "labs", "shops", "clinics"]} />
      </strong>
    </p>
  );
}

export function Polaroids() {
  return (
    <div style={{ "padding-block": "var(--space-6)" }}>
      <PolaroidStack
        label="Hand study"
        photos={[
          { src: "/photos/hand-1.jpg", alt: "A hand turning", caption: "1s" },
          { src: "/photos/hand-3.jpg", alt: "An open palm", caption: "3s" },
          { src: "/photos/hand-5.jpg", alt: "A hand closing", caption: "5s" },
        ]}
      />
    </div>
  );
}
