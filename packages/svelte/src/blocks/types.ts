import type { Attrs, Child } from "../types.ts";

export type Heading = {
  title: Child;
  description?: Child;
};

export type Block = Omit<Attrs, "title"> & Heading;

export type Feature = {
  icon?: Child;
  title: Child;
  text: Child;
};

export type Plan = {
  name: Child;
  /** The figure, such as "$20" or "Free". */
  price: Child;
  /** Follows the price, such as "per month". */
  period?: Child;
  description?: Child;
  features: Child[];
  /** The plan's call to action, usually a Button or link. */
  action: Child;
  /** Outlines the plan and adds a badge. */
  featured?: boolean;
  badge?: Child;
};

export type Question = { question: Child; answer: Child };
