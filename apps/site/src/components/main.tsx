import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion";
import { Button } from "@ui-sdk/react/button";
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuShortcut,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { Separator } from "@ui-sdk/react/separator";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { Textarea } from "@ui-sdk/react/textarea";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  toast,
} from "@ui-sdk/react/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

function Buttons() {
  return (
    <section className="demo" id="controls">
      <h2>Button</h2>
      <div className="row">
        <Button data-variant="primary">Publish</Button>
        <Button>Save draft</Button>
        <Button data-variant="ghost">Cancel</Button>
        <Button data-variant="danger">Delete</Button>
        <Button disabled>Disabled</Button>
      </div>
      <div className="row">
        <Button data-size="sm">Small</Button>
        <Button>Default</Button>
        <Button data-size="lg">Large</Button>
      </div>
    </section>
  );
}

function Fields() {
  return (
    <section className="demo">
      <h2>Field, input and textarea</h2>
      <form className="form" onSubmit={(e) => e.preventDefault()}>
        <Field name="name">
          <FieldLabel>Name</FieldLabel>
          <Input placeholder="Ada Lovelace" />
          <FieldDescription>Shown on your public profile.</FieldDescription>
        </Field>
        <Field name="email" invalid>
          <FieldLabel>Email</FieldLabel>
          <Input defaultValue="ada@" />
          <FieldError match>Enter a full email address.</FieldError>
        </Field>
        <Field name="bio">
          <FieldLabel>Bio</FieldLabel>
          <Textarea placeholder="A line or two about you" />
        </Field>
      </form>
    </section>
  );
}

function Toggles() {
  return (
    <section className="demo">
      <h2>Checkbox, radio and switch</h2>
      <label>
        <Checkbox defaultChecked>
          <CheckboxIndicator />
        </Checkbox>
        Email me a weekly summary
      </label>
      <label>
        <Switch defaultChecked>
          <SwitchThumb />
        </Switch>
        Reduce motion
      </label>
      <Separator />
      <Field>
        <FieldLabel>Shipping</FieldLabel>
        <RadioGroup defaultValue="standard">
          {["Standard", "Express", "Overnight"].map((label) => (
            <label key={label}>
              <Radio value={label.toLowerCase()}>
                <RadioIndicator />
              </Radio>
              {label}
            </label>
          ))}
        </RadioGroup>
      </Field>
    </section>
  );
}

const ROLES = ["Viewer", "Editor", "Admin"];

function Choosers() {
  return (
    <section className="demo">
      <h2>Select and menu</h2>
      <Field>
        <FieldLabel>Role</FieldLabel>
        <Select placeholder="Choose a role">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((role) => (
              <SelectItem key={role} value={role.toLowerCase()}>
                <SelectItemText>{role}</SelectItemText>
                <SelectItemIndicator />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <div className="row">
        <Menu>
          <MenuTrigger>Project</MenuTrigger>
          <MenuContent>
            <MenuGroup>
              <MenuGroupLabel>Project</MenuGroupLabel>
              <MenuItem value="rename">
                Rename <MenuShortcut>R</MenuShortcut>
              </MenuItem>
              <MenuItem value="duplicate">
                Duplicate <MenuShortcut>D</MenuShortcut>
              </MenuItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuItem value="archive">Archive</MenuItem>
          </MenuContent>
        </Menu>
      </div>
    </section>
  );
}

function Overlays() {
  return (
    <section className="demo" id="overlays">
      <h2>Dialog, popover, tooltip and toast</h2>
      <div className="row">
        <Dialog>
          <DialogTrigger>Open dialog</DialogTrigger>
          <DialogBackdrop />
          <DialogContent>
            <DialogTitle>Share link</DialogTitle>
            <DialogDescription>
              Anyone with this link can view the project.
            </DialogDescription>
            <Field>
              <FieldLabel>Link</FieldLabel>
              <Input readOnly defaultValue="https://ui.rising.sh/p/q3" />
            </Field>
            <div className="row">
              <DialogClose data-variant="primary">Done</DialogClose>
            </div>
            <DialogClose aria-label="Close">×</DialogClose>
          </DialogContent>
        </Dialog>
        <Popover>
          <PopoverTrigger>Popover</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Notifications</PopoverTitle>
            <PopoverDescription>
              You are up to date. New mentions show here.
            </PopoverDescription>
            <div className="row">
              <PopoverClose data-size="sm">Close</PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
        <Tooltip>
          <TooltipTrigger>Hover me</TooltipTrigger>
          <TooltipContent>Saved two minutes ago</TooltipContent>
        </Tooltip>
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
      </div>
    </section>
  );
}

function Disclosure() {
  return (
    <section className="demo" id="disclosure">
      <h2>Tabs and accordion</h2>
      <Tabs defaultValue="account">
        <TabsList aria-label="Settings">
          <TabsTab value="account">Account</TabsTab>
          <TabsTab value="password">Password</TabsTab>
          <TabsTab value="billing">Billing</TabsTab>
        </TabsList>
        <TabsPanel value="account">Your name, email and photo.</TabsPanel>
        <TabsPanel value="password">Choose a new password.</TabsPanel>
        <TabsPanel value="billing">Your plan and invoices.</TabsPanel>
      </Tabs>
      <Accordion defaultValue={["shipping"]}>
        <AccordionItem value="shipping">
          <AccordionHeader>
            <AccordionTrigger>How long does shipping take?</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Two to five working days.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionHeader>
            <AccordionTrigger>Can I return an order?</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Within 30 days, unused.</AccordionPanel>
        </AccordionItem>
      </Accordion>
    </section>
  );
}

const CONTEXTS = ["site", "app"] as const;
type Context = (typeof CONTEXTS)[number];

function initialContext(): Context {
  const asked = new URLSearchParams(location.search).get("context");
  return asked === "app" ? "app" : "site";
}

// Sets the context on <html>, as an app would, so the overlays that portal to
// <body> follow it too. The query string keeps it across reloads and links.
function ContextSwitch() {
  const [context, setContext] = useState(initialContext);

  useEffect(() => {
    document.documentElement.dataset.context = context;
    const url = new URL(location.href);
    if (context === "site") url.searchParams.delete("context");
    else url.searchParams.set("context", context);
    history.replaceState(null, "", url);
  }, [context]);

  return (
    <div className="row" role="group" aria-label="Size context">
      {CONTEXTS.map((name) => (
        <Button
          key={name}
          data-size="sm"
          data-variant={name === context ? "primary" : undefined}
          aria-pressed={name === context}
          onClick={() => setContext(name)}
        >
          {name === "site" ? "Site" : "App"}
        </Button>
      ))}
    </div>
  );
}

const THEMES = [
  "rising",
  "dusk",
  "ember",
  "editorial",
  "sage",
  "oat",
  "cobalt",
] as const;
type Theme = (typeof THEMES)[number];

function initialTheme(): Theme {
  const asked = new URLSearchParams(location.search).get("theme");
  return THEMES.find((name) => name === asked) ?? "rising";
}

// The default theme sets no attribute. Like the context, the theme goes on
// <html> so portalled overlays follow it.
function ThemeSwitch() {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "rising") delete root.dataset.theme;
    else root.dataset.theme = theme;
    const url = new URL(location.href);
    if (theme === "rising") url.searchParams.delete("theme");
    else url.searchParams.set("theme", theme);
    history.replaceState(null, "", url);
  }, [theme]);

  return (
    <div className="row" role="group" aria-label="Theme">
      {THEMES.map((name) => (
        <Button
          key={name}
          data-size="sm"
          data-variant={name === theme ? "primary" : undefined}
          aria-pressed={name === theme}
          onClick={() => setTheme(name)}
        >
          {name}
        </Button>
      ))}
    </div>
  );
}

function Page() {
  return (
    <>
      <div className="doc">
        <h1>Components</h1>
        <p className="lead">
          @ui-sdk behaviour, painted by the risinghq theme. The same CSS styles
          these parts in React, Solid, Svelte and Vue. Site sizes suit pages
          people read; app sizes suit screens people work in.
        </p>
        <div className="switches">
          <ThemeSwitch />
          <ContextSwitch />
        </div>
      </div>
      <div className="demo-grid">
        <Buttons />
        <Fields />
        <Toggles />
        <Choosers />
        <Overlays />
        <Disclosure />
      </div>
      <ToastRegion toaster={toast}>
        {() => (
          <Toast>
            <div data-slot="toast-labels">
              <ToastTitle />
              <ToastDescription />
            </div>
            <ToastAction />
            <ToastClose aria-label="Dismiss">×</ToastClose>
          </Toast>
        )}
      </ToastRegion>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
