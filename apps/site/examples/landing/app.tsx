import {
  CallToAction,
  FAQ,
  Features,
  Hero,
  LogoRow,
  Pricing,
  Steps,
  Testimonials,
} from "@risinghq/ui/solid/blocks";
import { LinkButton, type LinkButtonProps } from "@risinghq/ui/solid/button";
import {
  FooterSection,
  Site,
  SiteFooter,
  SiteHeader,
  SiteLogo,
} from "@risinghq/ui/solid/shell";
import { render } from "@solidjs/web";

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

const link = (
  label: string,
  variant?: LinkButtonProps["variant"],
  size: LinkButtonProps["size"] = "lg",
) => (
  <LinkButton variant={variant} size={size} href="#">
    {label}
  </LinkButton>
);

// A product shot built from kit parts. A real page puts a screenshot here.
const ProductShot = () => (
  <div
    role="img"
    aria-label="The Acme dashboard: cash collected, invoices due and overdue customers"
    style={{
      display: "grid",
      gap: "var(--space-6)",
      padding: "var(--space-6)",
      background: "var(--surface-raised)",
      "user-select": "none",
      "pointer-events": "none",
    }}
  >
    <div class="columns" data-columns="2">
      <div data-slot="stat">
        <p data-slot="stat-label">Collected</p>
        <p data-slot="stat-value">$48,210</p>
        <p data-slot="stat-delta" data-trend="up">
          +12.4% this month
        </p>
      </div>
      <div data-slot="stat">
        <p data-slot="stat-label">Due</p>
        <p data-slot="stat-value">$9,860</p>
        <p data-slot="stat-delta">14 invoices</p>
      </div>
    </div>
    <ol data-slot="bar-list" aria-label="Overdue by customer">
      <li style={{ "--share": 1 }}>
        <span data-slot="bar-list-name">Globex</span>
        <span data-slot="bar-list-value">$4,120</span>
      </li>
      <li style={{ "--share": 0.55 }}>
        <span data-slot="bar-list-name">Initech</span>
        <span data-slot="bar-list-value">$2,270</span>
      </li>
      <li style={{ "--share": 0.3 }}>
        <span data-slot="bar-list-name">Hooli</span>
        <span data-slot="bar-list-value">$1,240</span>
      </li>
    </ol>
  </div>
);

function App() {
  return (
    <Site>
      <SiteHeader
        logo={<SiteLogo href="#">Acme</SiteLogo>}
        links={
          <>
            <li>
              <a href="#features">Product</a>
            </li>
            <li>
              <a href="#pricing">Pricing</a>
            </li>
            <li>
              <a href="#faq">FAQ</a>
            </li>
          </>
        }
        actions={link("Sign up", "primary", "sm")}
      />
      <main>
        <Hero
          layout="split"
          media={<ProductShot />}
          eyebrow="New: automatic reminders"
          title="Invoices that send themselves"
          lead="Acme drafts, sends and chases every invoice, so the month closes on time."
          actions={
            <>
              {link("Start free", "primary")}
              {link("Talk to sales")}
            </>
          }
        />
        <LogoRow label="Used by finance teams at">
          <span>Northwind</span>
          <span>Globex</span>
          <span>Initech</span>
          <span>Umbrella</span>
          <span>Hooli</span>
        </LogoRow>
        <Features
          id="features"
          title="Everything the month needs"
          description="From the first draft to the last payment."
          items={[
            {
              icon: (
                <Icon d="M3.5 1.5h9v13l-2.25-1.5-2.25 1.5-2.25-1.5-2.25 1.5zM6 5.5h4M6 8.5h4" />
              ),
              title: "Drafts from your data",
              text: "Hours and line items arrive from your tools, so an invoice is ready before you open it.",
            },
            {
              icon: (
                <Icon d="M8 1.5v2M8 12.5v2M3.5 8a4.5 4.5 0 1 0 9 0 4.5 4.5 0 0 0-9 0zM8 6v2.5l1.5 1" />
              ),
              title: "Reminders on time",
              text: "Late payers get a polite note on day one, day seven and day fourteen.",
            },
            {
              icon: <Icon d="M2 13.5h12M4 11V7M8 11V3.5M12 11V9" />,
              title: "Cash at a glance",
              text: "One page shows what came in, what is due and who is late.",
            },
          ]}
        />
        <Steps
          title="Set up in an afternoon"
          description="Three steps from sign-up to the first paid invoice."
          items={[
            {
              title: "Connect your bank",
              text: "Acme reads payments as they land and marks invoices paid.",
            },
            {
              title: "Import your customers",
              text: "Upload a CSV or sync from your accounting tool.",
            },
            {
              title: "Send the first invoice",
              text: "Acme drafts it from your hours; you check it and press send.",
            },
          ]}
        />
        <Testimonials
          title="Finance teams close on time"
          items={[
            {
              quote:
                "We used to chase invoices in a spreadsheet. Now the reminders go out and the money comes in.",
              name: "Ana Ruiz",
              role: "Controller, Northwind",
            },
            {
              quote: "Month-end went from four days to one.",
              name: "Sam Okafor",
              role: "Head of finance, Globex",
            },
            {
              quote:
                "Our clients pay faster because every invoice arrives the same day the work ends.",
              name: "Lena Park",
              role: "Founder, Initech",
            },
          ]}
        />
        <Pricing
          id="pricing"
          title="Pricing"
          description="Every plan includes unlimited customers."
          plans={[
            {
              name: "Starter",
              price: "Free",
              description: "For a freelancer's first clients.",
              features: ["10 invoices a month", "Email reminders", "One user"],
              action: link("Start free", undefined, "md"),
            },
            {
              name: "Team",
              price: "$20",
              period: "per month",
              description: "For a small team that bills weekly.",
              features: [
                "Unlimited invoices",
                "Automatic reminders",
                "Five users",
                "Bank sync",
              ],
              action: link("Start a trial", "primary", "md"),
              featured: true,
              badge: "Popular",
            },
            {
              name: "Business",
              price: "$60",
              period: "per month",
              description: "For finance teams with approvals.",
              features: ["Everything in Team", "Approvals", "Unlimited users"],
              action: link("Talk to sales", undefined, "md"),
            },
          ]}
        />
        <FAQ
          id="faq"
          title="Questions"
          description="Write to support@acme.test for anything else."
          items={[
            {
              question: "Can I import my old invoices?",
              answer: "Yes. Upload a CSV and Acme keeps their numbers.",
            },
            {
              question: "Which currencies does Acme bill in?",
              answer: "Any currency your bank accepts, one per customer.",
            },
            {
              question: "Can I cancel at any time?",
              answer: "Yes. Your data stays exportable for 90 days.",
            },
          ]}
        />
        <CallToAction
          title="Close this month on time"
          lead="Free for your first ten invoices. No card needed."
          actions={
            <>
              {link("Start free", "primary")}
              {link("Talk to sales")}
            </>
          }
        />
      </main>
      <SiteFooter
        brand={<SiteLogo href="#">Acme</SiteLogo>}
        bottom="© 2026 Acme"
      >
        <FooterSection title="Product">
          <li>
            <a href="#features">Features</a>
          </li>
          <li>
            <a href="#pricing">Pricing</a>
          </li>
        </FooterSection>
        <FooterSection title="Company">
          <li>
            <a href="#">About</a>
          </li>
          <li>
            <a href="#">Contact</a>
          </li>
        </FooterSection>
      </SiteFooter>
    </Site>
  );
}

render(() => <App />, document.body);
