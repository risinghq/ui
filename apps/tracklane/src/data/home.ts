import {
  Anchor,
  CreditCard,
  History,
  Hexagon,
  Leaf,
  MousePointer2,
  Mountain,
  Orbit,
  Triangle,
  Waves,
} from "lucide";

import { changelogHref } from "./changelog.ts";
import { href } from "./plans.ts";

export const logos = [
  { name: "Northpier", icon: Anchor },
  { name: "Fernway", icon: Leaf },
  { name: "Hexley", icon: Hexagon },
  { name: "Altamira", icon: Mountain },
  { name: "Periapsis", icon: Orbit },
  { name: "Lowtide", icon: Waves },
  { name: "Trigon", icon: Triangle },
];

export const quotes = [
  {
    text: "Half of our small fixes now start and end with an agent. We read the result, not the ticket.",
    name: "Ines Duarte",
    role: "Head of engineering, Northpier",
    tone: "blue",
  },
  {
    text: "The spec, the issue and the change sit next to each other. New people stop asking where the decision was made, because it is one click from the code.",
    name: "Tomas Lindqvist",
    role: "Staff engineer, Hexley",
    tone: "ink",
  },
  {
    text: "We moved forty people in a week. Planning went from a Monday meeting to a page everyone had already read.",
    name: "Priya Raman",
    role: "Chief product officer, Altamira",
    tone: "paper",
  },
  {
    text: "It is fast enough that nobody keeps a private list.",
    name: "Joel Mbeki",
    role: "Founder, Lowtide",
    tone: "lime",
  },
] as const;

export const platform = [
  {
    icon: MousePointer2,
    title: "Agents",
    text: "Assign an issue to an agent, mention it in a thread, or let it join on its own.",
    href: href.agents,
  },
  {
    icon: History,
    title: "Changelog",
    text: "What shipped, week by week, with a feed your tools can read.",
    href: changelogHref(),
  },
  {
    icon: CreditCard,
    title: "Plans",
    text: "Free for small teams. Single sign-on and audit logs when you grow.",
    href: href.pricing,
  },
];
