// The live examples on the component pages, built from the kit's Solid
// components.

import { Avatar } from "@risinghq/ui/solid/avatar";
import { Button } from "@risinghq/ui/solid/button";
import { Accordion, Collapsible, Tabs } from "@risinghq/ui/solid/disclosure";
import { Demo } from "@risinghq/ui/solid/docs";
import { TextField } from "@risinghq/ui/solid/field";
import { Toolbar } from "@risinghq/ui/solid/layout";
import { Menu } from "@risinghq/ui/solid/menu";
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
