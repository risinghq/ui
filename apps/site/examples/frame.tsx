// The app frame the block examples sit in, so each example's source shows
// only its block.

import {
  AppShell,
  CollapseButton,
  Logo,
  Main,
  Sidebar,
  SidebarLink,
  SidebarSection,
  SkipLink,
  Topbar,
} from "@risinghq/ui/solid/shell";
import type { JSX } from "@solidjs/web";
import { For } from "solid-js";

const Icon = (props: { d: string }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    aria-hidden="true"
  >
    <path d={props.d} />
  </svg>
);

const LINKS = [
  {
    label: "Overview",
    d: "M2.5 2.5h4.5v4.5h-4.5zM9 2.5h4.5v4.5h-4.5zM2.5 9h4.5v4.5h-4.5zM9 9h4.5v4.5h-4.5z",
  },
  {
    label: "Invoices",
    d: "M3.5 1.5h9v13l-2.25-1.5-2.25 1.5-2.25-1.5-2.25 1.5zM6 5.5h4M6 8.5h4",
  },
  {
    label: "Customers",
    d: "M8 2.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM2.5 14.5c.5-3 2.75-4.5 5.5-4.5s5 1.5 5.5 4.5",
  },
  { label: "Settings", d: "M1.5 3.5h13v9h-13zM1.5 6.5h13" },
];

export function Frame(props: { current: string; children: JSX.Element }) {
  return (
    <AppShell frame="viewport">
      <SkipLink />
      <Sidebar>
        <header>
          <Logo href="#">Acme</Logo>
        </header>
        <SidebarSection title="Work">
          <For each={LINKS}>
            {(link) => (
              <SidebarLink
                href="#"
                current={link.label === props.current}
                icon={<Icon d={link.d} />}
              >
                {link.label}
              </SidebarLink>
            )}
          </For>
        </SidebarSection>
        <footer>
          <CollapseButton />
        </footer>
      </Sidebar>
      <Main>
        <Topbar>
          <span>Acme</span>
          <span aria-hidden="true">/</span>
          <strong>{props.current}</strong>
        </Topbar>
        {props.children}
      </Main>
    </AppShell>
  );
}
