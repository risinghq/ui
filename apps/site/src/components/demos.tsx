import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion";
import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar";
import { Button } from "@ui-sdk/react/button";
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/react/carousel";
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
} from "@ui-sdk/react/combobox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@ui-sdk/react/command";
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
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@ui-sdk/react/hover-card";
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
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@ui-sdk/react/meter";
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/react/pagination";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/react/progress";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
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
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/react/slider";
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
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { useState } from "react";

// Each component page imports its demo and renders it as an island.
export function Buttons() {
  return (
    <section className="demo" id="controls">
      <h3>Button</h3>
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

export function Fields() {
  return (
    <section className="demo">
      <h3>Field, input and textarea</h3>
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

export function Toggles() {
  return (
    <section className="demo">
      <h3>Checkbox, radio and switch</h3>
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

export function Choosers() {
  return (
    <section className="demo">
      <h3>Select and menu</h3>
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

export function Overlays() {
  return (
    <section className="demo" id="overlays">
      <h3>Dialog, popover, tooltip and toast</h3>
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
            <DialogClose aria-label="Close" />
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

export function Disclosure() {
  return (
    <section className="demo" id="disclosure">
      <h3>Tabs and accordion</h3>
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

const FRAMEWORKS = [
  "Astro",
  "Next.js",
  "Nuxt",
  "Remix",
  "SolidStart",
  "SvelteKit",
];

export function Search() {
  const [group, setGroup] = useState<HTMLDivElement | null>(null);
  return (
    <section className="demo" id="search">
      <h3>Combobox and command</h3>
      <Field>
        <FieldLabel>Framework</FieldLabel>
        <Combobox>
          <div ref={setGroup} data-slot="input-group">
            <ComboboxInput placeholder="Pick a framework" />
            <ComboboxTrigger aria-label="Show frameworks" />
          </div>
          <ComboboxContent anchor={group}>
            <ComboboxEmpty>No framework matches.</ComboboxEmpty>
            <ComboboxList>
              {FRAMEWORKS.map((name) => (
                <ComboboxItem
                  key={name}
                  value={name.toLowerCase()}
                  label={name}
                >
                  {name}
                  <ComboboxItemIndicator />
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
      <Command>
        <CommandInput
          aria-label="Search commands"
          placeholder="Type a command"
        />
        <CommandEmpty>No command matches.</CommandEmpty>
        <CommandList>
          <CommandGroup>
            <CommandGroupLabel>Invoices</CommandGroupLabel>
            <CommandItem value="new-invoice" shortcut="mod+n">
              <span>New invoice</span>
              <CommandShortcut />
            </CommandItem>
            <CommandItem value="export">
              <span>Export to CSV</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup>
            <CommandGroupLabel>Settings</CommandGroupLabel>
            <CommandItem value="billing" shortcut="mod+b">
              <span>Billing</span>
              <CommandShortcut />
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </section>
  );
}

export function Choices() {
  return (
    <section className="demo" id="choices">
      <h3>Segmented control and toggle</h3>
      <Field>
        <FieldLabel>View</FieldLabel>
        <SegmentedControl defaultValue="list">
          <SegmentedControlIndicator />
          <SegmentedControlItem value="list">List</SegmentedControlItem>
          <SegmentedControlItem value="board">Board</SegmentedControlItem>
          <SegmentedControlItem value="calendar">Calendar</SegmentedControlItem>
        </SegmentedControl>
      </Field>
      <div className="row">
        <Toggle defaultPressed>Pinned</Toggle>
        <ToggleGroup aria-label="Text style" multiple>
          <Toggle value="bold" aria-label="Bold">
            <b>B</b>
          </Toggle>
          <Toggle value="italic" aria-label="Italic">
            <i>I</i>
          </Toggle>
          <Toggle value="underline" aria-label="Underline">
            <u>U</u>
          </Toggle>
        </ToggleGroup>
      </div>
    </section>
  );
}

export function Ranges() {
  return (
    <section className="demo" id="ranges">
      <h3>Slider, progress and meter</h3>
      <Slider defaultValue={40}>
        <SliderValue />
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb aria-label="Volume" />
          </SliderTrack>
        </SliderControl>
      </Slider>
      <Progress value={60}>
        <ProgressLabel>Exporting</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <Meter value={68}>
        <MeterLabel>Storage used</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    </section>
  );
}

const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing"];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

export function People() {
  return (
    <section className="demo" id="people">
      <h3>Avatar, hover card and collapsible</h3>
      <div className="row">
        {PEOPLE.map((name) => (
          <Avatar key={name}>
            <AvatarFallback>
              <span aria-hidden="true">{initials(name)}</span>
              <span data-slot="visually-hidden">{name}</span>
            </AvatarFallback>
          </Avatar>
        ))}
        <HoverCard>
          <HoverCardTrigger href="#people">@ada</HoverCardTrigger>
          <HoverCardContent>
            <strong>Ada Lovelace</strong>
            <p>Wrote the first published program, for the Analytical Engine.</p>
          </HoverCardContent>
        </HoverCard>
      </div>
      <Collapsible>
        <CollapsibleTrigger>Order 4189: 3 items</CollapsibleTrigger>
        <CollapsiblePanel>
          Linen shirt, canvas tote and wool socks.
        </CollapsiblePanel>
      </Collapsible>
    </section>
  );
}

export function Navigation() {
  return (
    <section className="demo" id="navigation">
      <h3>Pagination and drawer</h3>
      <Pagination aria-label="Pages" pageCount={10}>
        <PaginationList>
          {({ items }) => (
            <>
              <PaginationItem>
                <PaginationPrevious aria-label="Previous page" />
              </PaginationItem>
              {items.map((item, index) => (
                <PaginationItem
                  key={typeof item === "number" ? item : `gap-${index}`}
                >
                  {typeof item === "number" ? (
                    <PaginationLink page={item} />
                  ) : (
                    <PaginationEllipsis>…</PaginationEllipsis>
                  )}
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext aria-label="Next page" />
              </PaginationItem>
            </>
          )}
        </PaginationList>
      </Pagination>
      <div className="row">
        <Drawer>
          <DrawerTrigger>Open drawer</DrawerTrigger>
          <DrawerBackdrop />
          <DrawerContent>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>
              Narrow the list by status and date.
            </DrawerDescription>
            <div className="row">
              <DrawerClose data-variant="primary">Apply</DrawerClose>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </section>
  );
}

export function Toasts() {
  return (
    <ToastRegion toaster={toast}>
      {() => (
        <Toast>
          <div data-slot="toast-labels">
            <ToastTitle />
            <ToastDescription />
          </div>
          <ToastAction />
          <ToastClose aria-label="Dismiss" />
        </Toast>
      )}
    </ToastRegion>
  );
}

const releases = [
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
    <ScrollArea style={{ "--scroll-area-height": "16rem" } as object}>
      <ScrollAreaViewport role="region" aria-label="Release notes">
        <ScrollAreaContent>
          {releases.map(([version, date, text]) => (
            <article key={version} className="release">
              <h4>
                {version} <small>{date}</small>
              </h4>
              <p>{text}</p>
            </article>
          ))}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  );
}

const invoices = [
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
    <ScrollArea style={{ "--scroll-area-height": "13rem" } as object}>
      <ScrollAreaViewport role="region" aria-label="Invoices">
        <table data-slot="table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
              <th data-align="end">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(([id, customer, amount]) => (
              <tr key={id}>
                <td>{id}</td>
                <td>{customer}</td>
                <td data-align="end">{amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  );
}

const plans = [
  ["Starter", "One project and a shared inbox."],
  ["Team", "Ten projects, roles and an audit log."],
  ["Business", "Single sign-on and a support line."],
  ["Enterprise", "Your own region and a named engineer."],
] as const;

export function Carousels() {
  return (
    <Carousel aria-label="Plans">
      <CarouselPrevious aria-label="Previous plan" />
      <CarouselViewport>
        <CarouselContent>
          {plans.map(([name, text]) => (
            <CarouselItem key={name}>
              <div data-slot="card" className="slide">
                <h4>{name}</h4>
                <p>{text}</p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label="Next plan" />
      <CarouselIndicatorGroup aria-label="Choose a plan">
        {plans.map(([name], page) => (
          <CarouselIndicator key={name} page={page + 1} aria-label={name} />
        ))}
      </CarouselIndicatorGroup>
    </Carousel>
  );
}
