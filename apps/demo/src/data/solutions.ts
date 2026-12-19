export type Ground =
  | "ink"
  | "bark"
  | "pine"
  | "olive"
  | "sand"
  | "lemon"
  | "mint"
  | "moss"
  | "clay";

export type SolidName = "coin" | "padlock" | "laptop" | "stopwatch";

export type Solution = {
  slug: string;
  kind: "use" | "industry";
  name: string;
  short: string;
  ground: Ground;
  solid: SolidName;
  title: string;
  lead: string;
  /** Read word by word as the page scrolls. */
  statement: string;
  cards: { title: string; text: string; field: string; value: string }[];
  tabs: {
    name: string;
    code: string;
    steps: { title: string; text: string }[];
  }[];
  closing: string;
  story: string;
};

const record = (fields: [string, string][]) =>
  `{\n${fields.map(([k, v]) => `  "${k}": ${v}`).join(",\n")}\n}`;

export const solutions: Solution[] = [
  {
    slug: "authorization",
    kind: "use",
    name: "Risk and authorization",
    short: "Approve more, block the right ones",
    ground: "clay",
    solid: "padlock",
    title: "Know the merchant before you approve",
    lead: "Tamber returns the real merchant, its place and its risk while the card is still in the reader.",
    statement:
      "A card network gives you twenty-two characters and a code. That is too little to tell a corner shop from a fraud ring. Tamber matches the raw line to a real business, so a rule can act on who is charging, not on how they spell it.",
    cards: [
      {
        title: "Match the merchant",
        text: "One identity for every terminal, website and app a business charges from.",
        field: "Merchant",
        value: "Juniper Hardware",
      },
      {
        title: "Place the charge",
        text: "An address and coordinates, so a rule can compare them with the cardholder.",
        field: "Location",
        value: "418 Alder St, Tacoma",
      },
      {
        title: "Score the first visit",
        text: "See when a merchant is new to the network or new to this customer.",
        field: "First seen",
        value: "9 days ago",
      },
      {
        title: "Catch the copy",
        text: "Look-alike names are flagged against the business they imitate.",
        field: "Looks like",
        value: "Northwind Air",
      },
      {
        title: "Control by category",
        text: "Limit a card to fuel or groceries with a category that is checked, not declared.",
        field: "Category",
        value: "Fuel and charging",
      },
    ],
    tabs: [
      {
        name: "Authorization",
        code: record([
          ["merchant", '"Juniper Hardware"'],
          ["match", '"exact"'],
          ["category", '"Home improvement"'],
          ["distance_km", "2.4"],
          ["risk", '"low"'],
        ]),
        steps: [
          { title: "Receive", text: "Your processor sends the raw line." },
          { title: "Match", text: "Tamber finds the business behind it." },
          { title: "Decide", text: "Your rule reads clean fields." },
          { title: "Answer", text: "The reader shows approved." },
        ],
      },
      {
        name: "Review",
        code: record([
          ["merchant", '"NRTHWND AIR 0093"'],
          ["match", '"look_alike"'],
          ["imitates", '"Northwind Air"'],
          ["first_seen_days", "9"],
          ["risk", '"high"'],
        ]),
        steps: [
          { title: "Flag", text: "A look-alike name is marked." },
          { title: "Group", text: "Its other charges join the case." },
          { title: "Act", text: "Block the merchant in one rule." },
          { title: "Learn", text: "The verdict feeds the next match." },
        ],
      },
    ],
    closing: "Fewer false declines. The same rules, better inputs.",
    story: "lowtide",
  },
  {
    slug: "rewards",
    kind: "use",
    name: "Rewards and attribution",
    short: "Pay points for the right purchase",
    ground: "olive",
    solid: "coin",
    title: "Give points where they were earned",
    lead: "Write an offer for one shop, one chain or one street. Tamber tells you which purchases count.",
    statement:
      "An offer is only as good as the match behind it. When the name on the statement is wrong, a customer buys lunch and gets nothing. Tamber ties each purchase to the shop where it happened, so the points arrive before the receipt does.",
    cards: [
      {
        title: "Target one location",
        text: "Fund an offer for a single shop and leave the rest of the chain out.",
        field: "Offer",
        value: "Harbor St only",
      },
      {
        title: "See through the app",
        text: "Delivery and wallet charges resolve to the restaurant that cooked.",
        field: "Ordered from",
        value: "Pomelo Kitchen",
      },
      {
        title: "Count each once",
        text: "Holds, tips and refunds settle into one purchase.",
        field: "Net amount",
        value: "$18.45",
      },
      {
        title: "Prove the visit",
        text: "Send merchants a report they can check against their own till.",
        field: "Matched",
        value: "1,204 of 1,209",
      },
    ],
    tabs: [
      {
        name: "Local offer",
        code: record([
          ["offer", '"harbor-street-lunch"'],
          ["merchant", '"Pomelo Kitchen"'],
          ["location", '"Harbor St"'],
          ["eligible", "true"],
          ["points", "180"],
        ]),
        steps: [
          { title: "Define", text: "Pick the shop and the rate." },
          { title: "Match", text: "Purchases are checked as they land." },
          { title: "Award", text: "Points post in the same minute." },
          { title: "Report", text: "The shop sees what it paid for." },
        ],
      },
      {
        name: "Chain offer",
        code: record([
          ["offer", '"fuel-friday"'],
          ["merchant", '"Meridian Fuel"'],
          ["locations", "312"],
          ["eligible", "true"],
          ["points", "40"],
        ]),
        steps: [
          { title: "Define", text: "Choose a chain and a day." },
          { title: "Expand", text: "Every location is found for you." },
          { title: "Award", text: "Franchises count, resellers do not." },
          { title: "Report", text: "Compare lift by region." },
        ],
      },
    ],
    closing: "Every point can be traced to one till.",
    story: "perch",
  },
  {
    slug: "insights",
    kind: "use",
    name: "Analytics and AI",
    short: "Clean inputs for every model",
    ground: "moss",
    solid: "laptop",
    title: "Train on facts, not on receipts",
    lead: "Give your models one merchant, one category and one place for every transaction you hold.",
    statement:
      "Most spending models start with a month of cleaning. The same café appears under nine names, and half of the categories are guesses. Tamber cleans the history once and keeps it clean, so the model learns how people spend and not how terminals print.",
    cards: [
      {
        title: "Backfill the past",
        text: "Send years of history in one file and get it back in the same order.",
        field: "Rows",
        value: "84,210,667",
      },
      {
        title: "Spot the recurring",
        text: "Subscriptions, rent and salaries are named with their next date.",
        field: "Next charge",
        value: "Jan 4, $14.00",
      },
      {
        title: "Read cash flow",
        text: "Income and bills are split, so an offer can rest on what is left.",
        field: "Left each month",
        value: "$1,140",
      },
      {
        title: "Ask in words",
        text: "Agents query stable fields and can cite the rows they used.",
        field: "Cited rows",
        value: "37",
      },
    ],
    tabs: [
      {
        name: "Enrich",
        code: record([
          ["raw", '"SQ *BLUE KTTL 0417"'],
          ["merchant", '"Blue Kettle Coffee"'],
          ["category", '"Coffee shops"'],
          ["recurring", "false"],
          ["confidence", "0.98"],
        ]),
        steps: [
          { title: "Send", text: "Stream rows or drop a file." },
          { title: "Clean", text: "Names and categories are fixed." },
          { title: "Join", text: "Keys stay stable between runs." },
          { title: "Use", text: "Query it where your data lives." },
        ],
      },
      {
        name: "Predict",
        code: record([
          ["merchant", '"Lumen Internet"'],
          ["recurring", '"monthly"'],
          ["next_date", '"2027-01-04"'],
          ["next_amount", "48.00"],
          ["confidence", "0.94"],
        ]),
        steps: [
          { title: "Detect", text: "A pattern is found in the history." },
          { title: "Forecast", text: "The next date and amount are set." },
          { title: "Warn", text: "Tell the customer before it is due." },
          { title: "Check", text: "Each forecast is scored when it lands." },
        ],
      },
    ],
    closing: "One clean history. Every team reads the same one.",
    story: "cordial",
  },
  {
    slug: "disputes",
    kind: "use",
    name: "Disputes and support",
    short: "Answer 'what is this charge?'",
    ground: "lemon",
    solid: "stopwatch",
    title: "Answer the question before it is a dispute",
    lead: "Show a name, a logo, a map and a phone number. Most people only need a reminder.",
    statement:
      "People dispute what they do not recognise. A line of capital letters sends them to your support team, and a name they know sends them on with their day. Tamber puts the shop, the street and the hour next to the amount.",
    cards: [
      {
        title: "Show a name",
        text: "The one above the door, not the one on the bank form.",
        field: "Merchant",
        value: "Blue Kettle Coffee",
      },
      {
        title: "Show the place",
        text: "A map pin settles more questions than a help article.",
        field: "Location",
        value: "27 Orchard Ln, Salem",
      },
      {
        title: "Offer a way out",
        text: "Phone, site and cancel link for the business that charged.",
        field: "Cancel at",
        value: "lumen.example/plan",
      },
      {
        title: "Brief the agent",
        text: "Support opens the case with the same facts the customer sees.",
        field: "Case time",
        value: "1 min 50 s",
      },
    ],
    tabs: [
      {
        name: "In the app",
        code: record([
          ["merchant", '"Blue Kettle Coffee"'],
          ["address", '"27 Orchard Ln, Salem"'],
          ["phone", '"+1 503 555 0142"'],
          ["logo", '"kettle.svg"'],
          ["channel", '"in_person"'],
        ]),
        steps: [
          { title: "Open", text: "The customer taps the charge." },
          { title: "Recognise", text: "Name, map and time are there." },
          { title: "Contact", text: "One tap calls the shop." },
          { title: "Close", text: "No case is opened." },
        ],
      },
      {
        name: "At the desk",
        code: record([
          ["merchant", '"Lumen Internet"'],
          ["descriptor_history", "4"],
          ["recurring", '"monthly"'],
          ["cancel_url", '"lumen.example/plan"'],
          ["prior_disputes", "0"],
        ]),
        steps: [
          { title: "Read", text: "The agent sees the full record." },
          { title: "Explain", text: "Past names for the shop are listed." },
          { title: "Settle", text: "Refund, cancel or escalate." },
          { title: "File", text: "Evidence is attached for you." },
        ],
      },
    ],
    closing:
      "A clear line on the statement is the cheapest support you can buy.",
    story: "fennel",
  },
  {
    slug: "fintechs",
    kind: "industry",
    name: "Fintechs",
    short: "Ship a feature, not a data team",
    ground: "mint",
    solid: "laptop",
    title: "Launch with the data a bank spent years on",
    lead: "One endpoint gives a small team merchant names, categories and places on day one.",
    statement:
      "A young product is judged by its first screen, and the first screen is a list of transactions. Tamber makes that list readable from the first user, so your team can spend the quarter on the thing that makes you different.",
    cards: [
      {
        title: "Start in an afternoon",
        text: "A test key, one request and a set of sample rows.",
        field: "Setup",
        value: "1 endpoint",
      },
      {
        title: "Pay for what you send",
        text: "No minimum while you look for your first thousand users.",
        field: "Minimum",
        value: "$0",
      },
      {
        title: "Keep one schema",
        text: "Cards, transfers and bank feeds return the same fields.",
        field: "Sources",
        value: "3",
      },
      {
        title: "Grow without a rewrite",
        text: "The request you send at launch is the one you send at scale.",
        field: "Version",
        value: "v1",
      },
    ],
    tabs: [
      {
        name: "Feed",
        code: record([
          ["merchant", '"Pomelo Kitchen"'],
          ["logo", '"pomelo.svg"'],
          ["category", '"Restaurants"'],
          ["amount", "-23.90"],
          ["pending", "false"],
        ]),
        steps: [
          { title: "Connect", text: "Point your processor at us." },
          { title: "Render", text: "Use the name and logo as sent." },
          { title: "Group", text: "Categories make the first chart." },
          { title: "Extend", text: "Budgets and alerts come next." },
        ],
      },
      {
        name: "Budget",
        code: record([
          ["category", '"Groceries"'],
          ["spent", "312.40"],
          ["limit", "450.00"],
          ["merchants", "6"],
          ["days_left", "11"],
        ]),
        steps: [
          { title: "Sum", text: "Totals by category are ready." },
          { title: "Compare", text: "Set a limit for each one." },
          { title: "Notify", text: "Warn while there is time." },
          { title: "Refine", text: "Let people move a charge." },
        ],
      },
    ],
    closing: "Small team. Grown-up statement.",
    story: "fennel",
  },
  {
    slug: "banks",
    kind: "industry",
    name: "Banks",
    short: "One record across every system",
    ground: "sand",
    solid: "coin",
    title: "One merchant record for the whole bank",
    lead: "Cards, deposits, risk and marketing read the same name for the same business.",
    statement:
      "A large bank often holds five versions of one merchant, one for each system that touched it. Each team trusts its own. Tamber gives them a shared key, so a decision in one room can be checked from the next.",
    cards: [
      {
        title: "Run in your region",
        text: "Choose where records are processed and how long they are kept.",
        field: "Region",
        value: "us-west",
      },
      {
        title: "Audit each match",
        text: "Every answer carries its sources and the reason it was chosen.",
        field: "Evidence",
        value: "4 sources",
      },
      {
        title: "Change in stages",
        text: "Run beside your current vendor and compare row by row.",
        field: "Agreement",
        value: "96.2%",
      },
      {
        title: "Share one key",
        text: "The same merchant id in the app, the warehouse and the case tool.",
        field: "Merchant id",
        value: "mrc_7q2k",
      },
    ],
    tabs: [
      {
        name: "Compare",
        code: record([
          ["rows", "1000000"],
          ["same_merchant", "962114"],
          ["tamber_only", "31040"],
          ["vendor_only", "2311"],
          ["neither", "4535"],
        ]),
        steps: [
          { title: "Sample", text: "Send a month you know well." },
          { title: "Compare", text: "Read the differences by type." },
          { title: "Shadow", text: "Run both on live traffic." },
          { title: "Switch", text: "Move one system at a time." },
        ],
      },
      {
        name: "Audit",
        code: record([
          ["merchant_id", '"mrc_7q2k"'],
          ["sources", "4"],
          ["reviewed_by", '"model+human"'],
          ["changed_at", '"2026-11-02"'],
          ["previous", '"mrc_5d0a"'],
        ]),
        steps: [
          { title: "Trace", text: "See why a match was made." },
          { title: "Correct", text: "Send a fix with a reason." },
          { title: "Replay", text: "Past rows are updated with it." },
          { title: "Export", text: "Hand the log to your auditor." },
        ],
      },
    ],
    closing: "Less reconciling. One answer to give the regulator.",
    story: "lowtide",
  },
  {
    slug: "platforms",
    kind: "industry",
    name: "Platforms",
    short: "Enriched data inside your product",
    ground: "pine",
    solid: "stopwatch",
    title: "Put clean transactions in your own API",
    lead: "Processors and card programs pass Tamber fields to their clients under their own name.",
    statement:
      "Your clients ask for better data, and you already carry every row. Add Tamber to the path once and each program you run gets names, places and categories, with no new contract and no second integration.",
    cards: [
      {
        title: "Enable by program",
        text: "Turn fields on for one client and leave the others as they are.",
        field: "Programs",
        value: "14 on, 3 off",
      },
      {
        title: "Keep your format",
        text: "Map our fields to the names your clients already read.",
        field: "Mapped",
        value: "merchant_dba",
      },
      {
        title: "Stay in the path",
        text: "If we are slow, the raw row goes through on time.",
        field: "Timeout",
        value: "50 ms",
      },
      {
        title: "Bill it your way",
        text: "Usage is split by client, ready for your invoice.",
        field: "Usage",
        value: "By program",
      },
    ],
    tabs: [
      {
        name: "Webhook",
        code: record([
          ["program", '"fleet-cards"'],
          ["merchant", '"Meridian Fuel"'],
          ["category", '"Fuel and charging"'],
          ["enriched_ms", "31"],
          ["fallback", "false"],
        ]),
        steps: [
          { title: "Pass", text: "Send the row as it arrives." },
          { title: "Add", text: "Fields are added in the path." },
          { title: "Map", text: "Names are set to your schema." },
          { title: "Deliver", text: "Your client sees your API." },
        ],
      },
      {
        name: "Usage",
        code: record([
          ["program", '"fleet-cards"'],
          ["period", '"2026-11"'],
          ["rows", "4180222"],
          ["matched", "4096617"],
          ["late", "0"],
        ]),
        steps: [
          { title: "Count", text: "Rows are counted by program." },
          { title: "Check", text: "Match rate is shown beside it." },
          { title: "Invoice", text: "Export one line per client." },
          { title: "Limit", text: "Set a cap where you need one." },
        ],
      },
    ],
    closing: "One integration. Every program you run.",
    story: "meridian",
  },
];
