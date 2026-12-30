// What the club knows: its skills, walks, huts and hours.

import { Clock, Layers, MapPinned, type IconNode } from "lucide";

const base = import.meta.env.BASE_URL;
export const photo = (name: string) => `${base}photos/${name}.webp`;

export type Place =
  | "home"
  | "progress"
  | "coaching"
  | "chat"
  | "stats"
  | "profile";

export type SkillName = "climbing" | "maps" | "pace";

export type Skill = {
  value: SkillName;
  name: string;
  icon: IconNode;
  /** The guide's advice. */
  tip: string;
  drill: string;
  /** The walk to practise it on, whose photo stands in the pile. */
  walk: string;
};

export const LEVELS = 6;

export const SKILLS: Skill[] = [
  {
    value: "climbing",
    name: "Climbing",
    icon: Layers,
    tip: "Shorten your steps before the slope asks you to.",
    drill: "Walk ten minutes uphill without a stop. Slow down until you can.",
    walk: "Field road",
  },
  {
    value: "maps",
    name: "Map reading",
    icon: MapPinned,
    tip: "Turn the map until it faces the way you do.",
    drill: "Name the next three landmarks before you see them.",
    walk: "Lagoon shore",
  },
  {
    value: "pace",
    name: "Pace",
    icon: Clock,
    tip: "Count your steps for one minute, every hour.",
    drill: "Hold a hundred steps a minute for one song.",
    walk: "Ridge at dusk",
  },
];

export type Story = {
  value: string;
  photo: string;
  title: string;
  text: string;
};

export const TODAY: Story = {
  value: "today",
  photo: "meadow",
  title: "Find your stride",
  text: "Start slow, and leave room for the last hill.",
};

/** One story for each skill, in the skills' order. */
export const TRAIL: (Story & { value: SkillName })[] = [
  {
    value: "climbing",
    photo: "harvest",
    title: "Take the long rise",
    text: "The field road climbs so gently that you notice it on the way back.",
  },
  {
    value: "maps",
    photo: "lagoon",
    title: "Keep the water left",
    text: "One landmark you can always see beats ten on paper.",
  },
  {
    value: "pace",
    photo: "dunes",
    title: "Walk out the light",
    text: "Sand takes twice the time. Turn around before the sun does.",
  },
];

export const HUTS = [
  { value: "01", label: "Hut 01", about: "Stove · 4 beds", weekday: 18 },
  { value: "02", label: "Hut 02", about: "Lake view · 6 beds", weekday: 21 },
  { value: "03", label: "Hut 03", about: "Bike shed · 2 beds", weekday: 15 },
];

/** What a night costs more on a weekend. */
export const WEEKEND = 5;

export const DAYS = [
  { value: "wed", number: 30, name: "Wed", long: "Wed, Dec 30" },
  { value: "thu", number: 31, name: "Thu", long: "Thu, Dec 31" },
  { value: "fri", number: 1, name: "Fri", long: "Fri, Jan 1" },
  { value: "sat", number: 2, name: "Sat", long: "Sat, Jan 2", weekend: true },
  { value: "sun", number: 3, name: "Sun", long: "Sun, Jan 3", weekend: true },
];

export const ARRIVALS = ["09:00", "13:00", "17:30"].map((time) => ({
  value: time,
  label: time,
}));

export type Period = "today" | "week";

type Walked = {
  labels: string[];
  /** Hundreds of steps in each. */
  steps: number[];
  /** The bar that is picked at first. */
  best: number;
};

export const WALKED: Record<Period, Walked> = {
  today: {
    labels: ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"],
    steps: [14, 8, 22, 29, 18, 11],
    best: 3,
  },
  week: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    steps: [38, 61, 45, 76, 57, 31],
    best: 3,
  },
};
