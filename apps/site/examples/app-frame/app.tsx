import {
  Columns,
  PageHeader,
  SectionHeader,
  Toolbar,
} from "@risinghq/ui/solid/layout";
import {
  AppShell,
  CollapseButton,
  Logo,
  Main,
  Panel,
  Sidebar,
  SidebarLink,
  SidebarSection,
  SkipLink,
  TabBar,
  TabBarLink,
  Topbar,
} from "@risinghq/ui/solid/shell";
import { render } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";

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

const INVOICES = ["INV-2041", "INV-2040", "INV-2039", "INV-2038", "INV-2037"];

function App() {
  // The panel overlays the main column under 64rem, so it starts closed there.
  const [open, setOpen] = createSignal(
    matchMedia("(min-width: 64rem)").matches ? INVOICES[0] : undefined,
  );
  return (
    <AppShell frame="viewport">
      <SkipLink />
      <Sidebar>
        <header>
          <Logo href="#">Acme</Logo>
        </header>
        <SidebarSection title="Work">
          <SidebarLink
            href="#"
            icon={
              <Icon d="M2.5 2.5h4.5v4.5h-4.5zM9 2.5h4.5v4.5h-4.5zM2.5 9h4.5v4.5h-4.5zM9 9h4.5v4.5h-4.5z" />
            }
          >
            Overview
          </SidebarLink>
          <SidebarLink
            href="#"
            count={3}
            icon={
              <Icon d="M3.5 1.5h9v13l-2.25-1.5-2.25 1.5-2.25-1.5-2.25 1.5zM6 5.5h4M6 8.5h4" />
            }
            items={
              <>
                <SidebarLink href="#">Drafts</SidebarLink>
                <SidebarLink href="#" current>
                  Issued
                </SidebarLink>
                <SidebarLink href="#">Recurring</SidebarLink>
              </>
            }
          >
            Invoices
          </SidebarLink>
          <SidebarLink
            href="#"
            icon={
              <Icon d="M8 2.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM2.5 14.5c.5-3 2.75-4.5 5.5-4.5s5 1.5 5.5 4.5" />
            }
          >
            Customers
          </SidebarLink>
        </SidebarSection>
        <SidebarSection title="Settings">
          <SidebarLink
            href="#"
            icon={<Icon d="M1.5 3.5h13v9h-13zM1.5 6.5h13" />}
          >
            Billing
          </SidebarLink>
        </SidebarSection>
        <footer>
          <CollapseButton />
        </footer>
      </Sidebar>

      <Main>
        <Topbar>
          <span>Acme</span>
          <span aria-hidden="true">/</span>
          <strong>Invoices</strong>
        </Topbar>
        <PageHeader
          title="Invoices"
          description="Every invoice issued this quarter, newest first."
          actions={
            <>
              <button data-slot="button" data-variant="outline">
                Export
              </button>
              <button data-slot="button" data-variant="primary">
                New invoice
              </button>
            </>
          }
        />
        <div class="ui-stack" style={{ "--stack-gap": "var(--space-8)" }}>
          <Columns count={4} style={{ "--column-min": "9rem" }}>
            <div class="ui-tile">Issued</div>
            <div class="ui-tile">Paid</div>
            <div class="ui-tile">Overdue</div>
            <div class="ui-tile">Draft</div>
          </Columns>
          <section class="ui-stack" style={{ "--stack-gap": "var(--space-3)" }}>
            <Toolbar
              end={
                <button data-slot="button" data-variant="ghost">
                  Columns
                </button>
              }
            >
              <input
                data-slot="input"
                type="search"
                placeholder="Search"
                aria-label="Search"
                style={{ width: "14rem" }}
              />
              <button data-slot="button" data-variant="outline">
                Status
              </button>
            </Toolbar>
            <ul class="ui-stack" style={{ "--stack-gap": "var(--space-2)" }}>
              <For each={INVOICES}>
                {(id) => (
                  <li>
                    <button
                      type="button"
                      class="ui-tile"
                      style={{ width: "100%" }}
                      aria-pressed={open() === id ? "true" : "false"}
                      onClick={() => void setOpen(id)}
                    >
                      {id}
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </section>
        </div>
      </Main>

      <Show when={open()}>
        {(id) => (
          <Panel onClose={() => setOpen(undefined)}>
            <SectionHeader title={id()} description="Due in 14 days" />
            <div class="ui-stack">
              <div class="ui-tile" style={{ "min-height": "8rem" }}>
                details
              </div>
              <div class="ui-tile" style={{ "min-height": "16rem" }}>
                line items
              </div>
            </div>
          </Panel>
        )}
      </Show>

      <TabBar>
        <TabBarLink
          href="#"
          icon={
            <Icon d="M2.5 2.5h4.5v4.5h-4.5zM9 2.5h4.5v4.5h-4.5zM2.5 9h4.5v4.5h-4.5zM9 9h4.5v4.5h-4.5z" />
          }
        >
          Overview
        </TabBarLink>
        <TabBarLink
          href="#"
          count={3}
          current
          icon={
            <Icon d="M3.5 1.5h9v13l-2.25-1.5-2.25 1.5-2.25-1.5-2.25 1.5zM6 5.5h4M6 8.5h4" />
          }
        >
          Invoices
        </TabBarLink>
        <TabBarLink
          href="#"
          icon={
            <Icon d="M8 2.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM2.5 14.5c.5-3 2.75-4.5 5.5-4.5s5 1.5 5.5 4.5" />
          }
        >
          Customers
        </TabBarLink>
      </TabBar>
    </AppShell>
  );
}

render(() => <App />, document.body);
