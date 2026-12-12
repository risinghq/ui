import {
  FAQ,
  Features,
  Hero,
  LogoRow,
  Pricing,
} from "@risinghq/ui/solid/blocks";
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

const link = (label: string, variant?: string, size = "lg") => (
  <a data-slot="button" data-variant={variant} data-size={size} href="#">
    {label}
  </a>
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
