import { expect, it } from "vitest";

import { findMatches } from "../src/match-list.ts";

const cities = ["Lanzarote", "Málaga", "Oslo", "Atlanta"].map((label) => ({
  label,
}));

it("splits each label at the match, whatever its case and accents", () => {
  const found = findMatches(cities, " LA ");
  expect(found.map(({ before, hit, after }) => [before, hit, after])).toEqual([
    ["", "La", "nzarote"],
    ["Má", "la", "ga"],
    ["At", "la", "nta"],
  ]);
});

it("keeps every option while nothing is typed", () => {
  expect(findMatches(cities, "").map((match) => match.option)).toEqual(cities);
});
