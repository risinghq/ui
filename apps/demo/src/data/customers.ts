import type { Ground } from "./solutions.ts";

export const segments = ["Banks", "Fintechs", "Platforms"] as const;
export type Segment = (typeof segments)[number];

export type Customer = {
  slug: string;
  name: string;
  segment: Segment;
  ground: Ground;
  title: string;
  quote: string;
  by: string;
  role: string;
  stats: { value: number; unit?: string; text: string }[];
  before: string;
  change: string;
  after: string;
  fields: string[];
};

export const customers: Customer[] = [
  {
    slug: "perch",
    name: "Perch",
    segment: "Fintechs",
    ground: "olive",
    title: "Perch pays rewards to the shop on the corner",
    quote:
      "We can fund an offer for one bakery on one street and know that every point went to a person who stood in it.",
    by: "Ines Okafor",
    role: "Head of rewards",
    stats: [
      {
        value: 45000,
        unit: "+",
        text: "local shops matched to a street address",
      },
      { value: 3.1, unit: "×", text: "more offers used in the first month" },
      { value: 0.4, unit: "%", text: "of points corrected by hand" },
    ],
    before:
      "Perch lets renters earn points near home. The card network named the chain but not the shop, so offers had to cover whole brands and small merchants were left out.",
    change:
      "The team moved matching to Tamber in one release. Each purchase now carries a location id, and an offer is a list of those ids. Points post when the charge lands.",
    after:
      "Neighbourhood shops are now the largest group of partners. Support tickets about missing points fell, and the team stopped keeping its own merchant table.",
    fields: ["Merchant", "Location", "Channel"],
  },
  {
    slug: "lowtide",
    name: "Lowtide Bank",
    segment: "Banks",
    ground: "pine",
    title: "Lowtide Bank cut false declines without a looser rule",
    quote:
      "The rules did not change. What changed is that they finally knew which shop they were looking at.",
    by: "Marcus Thiele",
    role: "Director of card risk",
    stats: [
      { value: 38, unit: "%", text: "fewer good purchases declined" },
      { value: 31, unit: " ms", text: "added to the median authorization" },
      { value: 12, text: "rules retired in the first quarter" },
    ],
    before:
      "Lowtide had built a rule for each spelling of a risky name. The list grew every week and began to catch shops that only looked similar.",
    change:
      "Tamber ran beside the old vendor for six weeks on live traffic. The risk team read the differences by type, then moved its rules to merchant ids.",
    after:
      "One rule now does the work of a page of spellings. Reviewers see the address and the first-seen date, and most cases close on the first look.",
    fields: ["Merchant", "Risk", "Location", "First seen"],
  },
  {
    slug: "cordial",
    name: "Cordial",
    segment: "Fintechs",
    ground: "bark",
    title: "Cordial reads a year of spending in a minute",
    quote:
      "We deleted our cleaning pipeline. It was the best day the data team had all year.",
    by: "Priya Raman",
    role: "Lead data scientist",
    stats: [
      { value: 84, unit: "M", text: "past transactions cleaned in one run" },
      {
        value: 9,
        unit: " to 1",
        text: "spellings joined for the average café",
      },
      { value: 22, unit: "%", text: "better forecast of the month ahead" },
    ],
    before:
      "Cordial coaches people through their monthly budget. Its forecast was trained on raw names, so one café looked like nine habits.",
    change:
      "The team sent three years of history as files and received the same rows with stable ids. The model was retrained that week with no other change.",
    after:
      "The forecast improved on every segment. New features start from the clean table, and the weekly repair job no longer exists.",
    fields: ["Merchant", "Category", "Recurring"],
  },
  {
    slug: "meridian",
    name: "Meridian Pay",
    segment: "Platforms",
    ground: "ink",
    title: "Meridian Pay gave every client better data at once",
    quote:
      "Fourteen programs asked for this. We did it once, in the path, and turned it on for each of them.",
    by: "Tomas Lindqvist",
    role: "VP of product",
    stats: [
      { value: 14, text: "card programs live in one month" },
      { value: 98, unit: "%", text: "of rows matched to a merchant" },
      { value: 0, text: "client integrations changed" },
    ],
    before:
      "Meridian runs card programs for fleets, schools and clinics. Each client cleaned the same rows in its own way and blamed the processor for the rest.",
    change:
      "Tamber sits between the processor and the client webhook. Fields are mapped to names that clients already read, with a strict time limit.",
    after:
      "Enriched data is now part of the standard plan. Clients gained it without a release, and the sales team shows it in the first call.",
    fields: ["Merchant", "Category", "Usage"],
  },
  {
    slug: "fennel",
    name: "Fennel",
    segment: "Fintechs",
    ground: "sand",
    title: "Fennel's support team stopped explaining coffee",
    quote:
      "The most common question we had was a café under its owner's company name. That question is gone.",
    by: "Dana Whitlock",
    role: "Support lead",
    stats: [
      { value: 61, unit: "%", text: "fewer 'what is this?' tickets" },
      { value: 110, unit: " s", text: "to close the cases that remain" },
      { value: 4.8, text: "out of 5 for the statement screen" },
    ],
    before:
      "Fennel is a card for students. New users did not know the names on their statement and opened a ticket for small daily purchases.",
    change:
      "The statement screen now shows the name above the door, a map and the hour. The old line is one tap away for people who want it.",
    after:
      "Tickets about unknown charges fell within two weeks. Agents see the same record as the student, so the answers match.",
    fields: ["Merchant", "Location", "Logo"],
  },
  {
    slug: "harrow",
    name: "Harrow Mutual",
    segment: "Banks",
    ground: "moss",
    title: "Harrow Mutual retired five merchant tables",
    quote:
      "Each department had its own truth. Now a disagreement takes a minute to settle and has a source.",
    by: "Ruth Adeyemi",
    role: "Chief data officer",
    stats: [
      { value: 5, text: "internal tables replaced by one key" },
      {
        value: 96.2,
        unit: "%",
        text: "agreement with the old vendor on day one",
      },
      { value: 7, unit: " weeks", text: "from sample to the first system" },
    ],
    before:
      "Cards, deposits, marketing, risk and finance each kept a list of merchants. Reports never matched, and nobody could say which list was right.",
    change:
      "Harrow compared one month it knew well, then moved one system at a time to the shared merchant id. Corrections go through a single form.",
    after:
      "The monthly report now takes a morning. When a match is wrong, it is fixed once and the past rows follow.",
    fields: ["Merchant", "Merchant id", "Evidence"],
  },
  {
    slug: "cobble",
    name: "Cobble",
    segment: "Platforms",
    ground: "lemon",
    title: "Cobble files expenses before the trip is over",
    quote:
      "Our users photograph fewer receipts because the line already says what they bought and where.",
    by: "Leo Marchetti",
    role: "Co-founder",
    stats: [
      { value: 73, unit: "%", text: "of expenses filed with no typing" },
      { value: 18, text: "categories mapped to the ledger" },
      { value: 2, unit: " days", text: "faster close at month end" },
    ],
    before:
      "Cobble sells expense tools to small companies. Travellers had to pick a category for each charge, and accountants changed half of them later.",
    change:
      "Tamber categories are mapped to each company's ledger. Hotels, fuel and meals are filed as they land, with the city attached.",
    after:
      "People confirm a trip instead of filling a form. Accountants check exceptions only, and the books close sooner.",
    fields: ["Merchant", "Category", "Location"],
  },
  {
    slug: "alder",
    name: "Alder Credit Union",
    segment: "Banks",
    ground: "mint",
    title: "Alder warns its members before a bill arrives",
    quote:
      "A text two days before the charge is worth more to our members than any rate we could offer.",
    by: "Joan Petrie",
    role: "Digital banking manager",
    stats: [
      { value: 94, unit: "%", text: "of forecasts right on date and amount" },
      {
        value: 27,
        unit: "%",
        text: "fewer overdrafts among members who opted in",
      },
      { value: 160, unit: "K", text: "members covered at launch" },
    ],
    before:
      "Alder wanted to warn members about bills, but its core system could not tell a subscription from a weekly shop.",
    change:
      "Tamber names recurring charges and gives the next date and amount. Alder sends one message when the balance looks short.",
    after:
      "Overdrafts fell in the first statement cycle. Members ask for the message by name at the branch.",
    fields: ["Recurring", "Next date", "Merchant"],
  },
];

export const customer = (slug: string) => {
  const found = customers.find((c) => c.slug === slug);
  if (!found) throw new Error(`no customer ${slug}`);
  return found;
};
