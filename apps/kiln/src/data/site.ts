const base = "/kiln";

/** A path under the demo's base, with a trailing slash. */
export const to = (path: string) => `${base}${path}`;

export const href = {
  home: to("/"),
  scrape: to("/scrape/"),
  pricing: to("/pricing/"),
  about: to("/about/"),
  careers: to("/careers/"),
  signup: to("/signup/"),
  console: to("/app/"),
  github: "https://github.com/risinghq/ui",
};

export type Link = { label: string; href: string; description?: string };

export const product: Link[] = [
  {
    label: "Scrape",
    href: href.scrape,
    description: "Any page as clean Markdown or JSON.",
  },
  {
    label: "Pricing",
    href: href.pricing,
    description: "Credits that cover the web and the Archive.",
  },
];

export const company: Link[] = [
  {
    label: "About",
    href: href.about,
    description: "Why Kiln exists and who builds it.",
  },
  {
    label: "Careers",
    href: href.careers,
    description: "Open roles across six teams.",
  },
];

export const footerColumns = [
  {
    title: "Product",
    links: [
      ...product,
      { label: "The Archive", href: `${href.home}#archive` },
      { label: "Connect an agent", href: `${href.home}#connect` },
      { label: "Sign up", href: href.signup },
    ],
  },
  {
    title: "Scraping",
    links: [
      { label: "Formats", href: `${href.scrape}#formats` },
      { label: "Files and media", href: `${href.scrape}#features` },
      { label: "Benchmarks", href: `${href.scrape}#benchmarks` },
      { label: "Build or buy", href: `${href.scrape}#compare` },
      { label: "Security", href: `${href.scrape}#security` },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Use cases", href: `${href.home}#use-cases` },
      { label: "Performance", href: `${href.home}#performance` },
      { label: "Questions", href: `${href.home}#faq` },
    ],
  },
  {
    title: "Company",
    links: [
      ...company,
      { label: "Open source", href: `${href.home}#open-source` },
      { label: "GitHub", href: href.github },
    ],
  },
];

/** The endpoints the hero's field can run, with the prompts it types. */
export const endpoints = [
  {
    value: "search",
    label: "Search",
    placeholder: "Search the web",
    prompts: [
      "latest papers on retrieval for agents",
      "kiln furnace temperature ranges",
      "open source vector databases",
    ],
  },
  {
    value: "scrape",
    label: "Scrape",
    placeholder: "https://example.com",
    prompts: [
      "https://example.com/pricing",
      "https://example.com/docs/start",
      "https://example.com/blog",
    ],
  },
  {
    value: "map",
    label: "Map",
    placeholder: "https://example.com",
    prompts: ["https://example.com", "https://example.org/docs"],
  },
  {
    value: "crawl",
    label: "Crawl",
    placeholder: "https://example.com/docs",
    prompts: ["https://example.com/docs", "https://example.org/changelog"],
  },
] as const;

export const commands = {
  mcp: "npx -y kiln-mcp",
  cli: "npx kiln-cli login",
  prompt: "Read and follow https://kiln.example/agent-onboarding/SKILL.md",
  skill: "curl -sL https://kiln.example/agent-onboarding/SKILL.md",
};
