// What the club knows: its strokes, courts, days and hours.

import { Clock, Flag, Layers, type IconNode } from "lucide";

const base = import.meta.env.BASE_URL;
export const photo = (name: string) => `${base}photos/${name}.webp`;

export type Place =
  | "home"
  | "progress"
  | "coaching"
  | "chat"
  | "stats"
  | "profile";

export type SkillName = "forehand" | "serve" | "footwork";

export type Skill = {
  value: SkillName;
  name: string;
  icon: IconNode;
  /** The coach's advice. */
  tip: string;
  drill: string;
};

export const LEVELS = 6;

export const SKILLS: Skill[] = [
  {
    value: "forehand",
    name: "Forehand",
    icon: Flag,
    tip: "Meet the ball just ahead of your lead hip.",
    drill:
      "Drop ten balls and catch each one at contact height. Then swing through that point.",
  },
  {
    value: "serve",
    name: "Serve",
    icon: Layers,
    tip: "Reach up to the toss with a loose wrist.",
    drill:
      "Practice five tosses without swinging. Aim just in front of your right shoulder.",
  },
  {
    value: "footwork",
    name: "Footwork",
    icon: Clock,
    tip: "Split step as your opponent starts the swing.",
    drill:
      "Shadow ten split steps on the baseline. Land light, then push off to one side.",
  },
];

export const skillOf = (name: SkillName) =>
  SKILLS.find(({ value }) => value === name)!;

export type Story = {
  value: string;
  photo: string;
  title: string;
  text: string;
};

export const STORIES: Story[] = [
  {
    value: "forehand",
    photo: "forehand-story",
    title: "Find your forehand",
    text: "Turn your shoulders early and leave room for the swing.",
  },
  {
    value: "serve",
    photo: "serve-story",
    title: "Clear the net",
    text: "Aim a racket length above the tape to give your shot room.",
  },
];

export type Drill = {
  value: SkillName;
  name: string;
  photo: string;
  /** The story its card opens. */
  story: string;
};

/** One card for each stroke, in the strokes' order. */
export const DRILLS: Drill[] = [
  {
    value: "forehand",
    name: "Contact point",
    photo: "contact",
    story: "forehand",
  },
  { value: "serve", name: "Serve setup", photo: "serve", story: "serve" },
  {
    value: "footwork",
    name: "Court coverage",
    photo: "forehand",
    story: "forehand",
  },
];

export const COURTS = [
  { value: "01", label: "Court 01", about: "Clay · Outdoor", price: 21 },
  { value: "02", label: "Court 02", about: "Hard · Outdoor", price: 23 },
  { value: "03", label: "Court 03", about: "Hard · Indoor", price: 27 },
];

export const DAYS = [
  { value: "wed", number: 30, name: "Wed", long: "Wed, Dec 30" },
  { value: "thu", number: 31, name: "Thu", long: "Thu, Dec 31" },
  { value: "fri", number: 1, name: "Fri", long: "Fri, Jan 1" },
  { value: "sat", number: 2, name: "Sat", long: "Sat, Jan 2" },
  { value: "sun", number: 3, name: "Sun", long: "Sun, Jan 3" },
];

export const TIMES = ["08:00", "12:00", "17:30"].map((time) => ({
  value: time,
  label: time,
}));

export type Period = "today" | "week";

type Landed = {
  labels: string[];
  shots: number[];
};

export const LANDED: Record<Period, Landed> = {
  today: {
    labels: ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"],
    shots: [16, 9, 24, 31, 20, 12],
  },
  week: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    shots: [34, 58, 43, 72, 54, 29],
  },
};
