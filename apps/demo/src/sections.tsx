import {
  CallToAction,
  FAQ,
  Features,
  Hero,
  LogoRow,
  Pricing,
  Testimonials,
} from "@risinghq/ui/solid/blocks";
import { Badge, Table } from "@risinghq/ui/solid/elements";
import { FooterSection, SiteFooter, SiteLogo } from "@risinghq/ui/solid/shell";
import { For } from "solid-js";

import { Flow } from "./Flow.tsx";

export const Opening = () => (
  <>
    <Hero
      title="Bill for what your API carries"
      lead="Weir counts every call, prices it by your plan and sends the invoice. You write one line of code."
      actions={
        <>
          <a
            data-slot="button"
            data-variant="primary"
            data-size="lg"
            href="#plans"
          >
            Start metering
          </a>
          <a data-slot="button" data-size="lg" href="#price">
            Try the estimator
          </a>
        </>
      }
      media={<Flow />}
    />
    <LogoRow label="Metering 4 billion calls a month for">
      <For
        each={[
          "Parcelway",
          "Northline",
          "Halden",
          "Osprey Maps",
          "Field & Fen",
        ]}
      >
        {(name) => <span>{name}</span>}
      </For>
    </LogoRow>
  </>
);

const INVOICES = [
  { id: "W-2041", customer: "Parcelway", amount: "$460.00", state: "Paid" },
  { id: "W-2042", customer: "Northline", amount: "$318.40", state: "Paid" },
  { id: "W-2043", customer: "Halden Foods", amount: "$117.60", state: "Due" },
  { id: "W-2044", customer: "Osprey Maps", amount: "$42.80", state: "Late" },
] as const;
const TONES = { Paid: "success", Due: "accent", Late: "danger" } as const;

export const Invoices = () => (
  <Table stack>
    <thead>
      <tr>
        <th>Invoice</th>
        <th>Customer</th>
        <th>Status</th>
        <th data-align="end">Amount</th>
      </tr>
    </thead>
    <tbody>
      <For each={INVOICES}>
        {(row) => (
          <tr>
            <td data-label="Invoice">{row.id}</td>
            <td data-label="Customer">{row.customer}</td>
            <td data-label="Status">
              <Badge tone={TONES[row.state]}>{row.state}</Badge>
            </td>
            <td data-label="Amount" data-align="end">
              {row.amount}
            </td>
          </tr>
        )}
      </For>
    </tbody>
  </Table>
);

export const Details = () => (
  <Features
    title="What happens between the call and the payment"
    items={[
      {
        title: "Late events still count",
        text: "A call that arrives within 72 hours lands on the right invoice.",
      },
      {
        title: "Retries count once",
        text: "Each event carries a key, so a resend never bills twice.",
      },
      {
        title: "Customers see the meter",
        text: "Embed the usage chart, so no invoice comes as a surprise.",
      },
    ]}
  />
);

export const Quotes = () => (
  <Testimonials
    title="From teams that bill by the call"
    items={[
      {
        quote:
          "We deleted four cron jobs and a spreadsheet. The first invoice run took a minute.",
        name: "Ines Duarte",
        role: "Platform lead, Parcelway",
      },
      {
        quote:
          "Support used to rebuild usage by hand. Now the customer opens the same chart we do.",
        name: "Tomas Reyl",
        role: "Head of support, Northline",
      },
      {
        quote: "We changed our pricing on a Tuesday and nobody had to deploy.",
        name: "Asha Menon",
        role: "Founder, Osprey Maps",
      },
    ]}
  />
);

const choose = (label: string, primary = false) => (
  <a
    data-slot="button"
    data-variant={primary ? "primary" : undefined}
    href="#plans"
  >
    {label}
  </a>
);

export const Plans = () => (
  <Pricing
    id="plans"
    title="Plans"
    description="Every plan has every feature. You pay for volume."
    plans={[
      {
        name: "Brook",
        price: "Free",
        description: "For an API finding its first customers.",
        features: ["1 million events a month", "3 meters", "Email support"],
        action: choose("Start free"),
      },
      {
        name: "River",
        price: "$90",
        period: "per month",
        description: "For an API that pays the bills.",
        features: [
          "50 million events a month",
          "Unlimited meters",
          "Embedded usage charts",
          "Support within 4 hours",
        ],
        action: choose("Start metering", true),
        featured: true,
        badge: "Most teams",
      },
      {
        name: "Delta",
        price: "Custom",
        description: "For billions of calls and a finance team.",
        features: [
          "Volume pricing",
          "Your own region",
          "Audit log export",
          "A named engineer",
        ],
        action: choose("Talk to us"),
      },
    ]}
  />
);

export const Questions = () => (
  <FAQ
    title="Questions"
    items={[
      {
        question: "What counts as an event?",
        answer:
          "Anything you send to a meter: a call, a gigabyte, a minute of compute.",
      },
      {
        question: "Can I change a plan mid-month?",
        answer:
          "Yes. Calls before the change keep the old rate and calls after it take the new one.",
      },
      {
        question: "Who charges the card?",
        answer:
          "Your own payment account. Weir sends it the invoice and records the result.",
      },
    ]}
  />
);

export const Closing = () => (
  <CallToAction
    title="Put a gauge on your API"
    lead="Send your first event in five minutes."
    actions={
      <a data-slot="button" data-variant="primary" data-size="lg" href="#plans">
        Start metering
      </a>
    }
  />
);

export const Footer = () => (
  <SiteFooter
    brand={
      <>
        <SiteLogo href="/demo/">Weir</SiteLogo>
        <p>Usage billing for API companies.</p>
      </>
    }
    bottom={
      <p>
        Weir is a made-up company. This page shows{" "}
        <a href="https://ui.rising.sh/">@risinghq/ui</a> under its own brand.
      </p>
    }
  >
    <FooterSection title="Product">
      <li>
        <a href="#measure">Measure</a>
      </li>
      <li>
        <a href="#price">Price</a>
      </li>
      <li>
        <a href="#collect">Collect</a>
      </li>
    </FooterSection>
    <FooterSection title="This demo">
      <li>
        <a href="https://github.com/risinghq/ui/tree/master/apps/demo">
          Source
        </a>
      </li>
      <li>
        <a href="https://ui.rising.sh/installation/">Install the kit</a>
      </li>
    </FooterSection>
  </SiteFooter>
);
