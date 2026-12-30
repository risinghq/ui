import { Color, type ColorRepresentation } from "three";

export type Leaf =
  | "oval"
  | "heart"
  | "palmate"
  | "fan"
  | "oak"
  | "ash"
  | "pine";
export type Habit = "round" | "oval" | "vase" | "column" | "cone" | "weeping";
export type Species = {
  leaf: Leaf;
  habit: Habit;
  /** Rough full height in metres of a street tree of this kind. */
  mature: number;
  /** Multiplies the green leaf artwork, so red and blue leaves need a gain above 1. */
  tint: ColorRepresentation;
  /** A smooth trunk's colour. Others use the furrowed bark texture. */
  smooth?: ColorRepresentation;
};

const conifer =
  /pine|spruce|\bfir|cedar|larch|yew|juniper|falsecypress|hemlock|redwood/;

const leaves: [RegExp, Leaf][] = [
  [conifer, "pine"],
  [/\boak/, "oak"],
  [/ginkgo/, "fan"],
  [/maple|plane|sycamore|sweetgum|tulip|buckeye|chestnut/, "palmate"],
  [
    /\bash|locust|coffeetree|walnut|butternut|hickory|heaven|pagoda|sumac|golden|cork tree|yellowwood|peashrub|devil/,
    "ash",
  ],
  [/linden|basswood|catalpa|redbud|katsura|mulberry|poplar|aspen/, "heart"],
];

const habits: [RegExp, Habit][] = [
  [/columnar|fastigiate|pyramidal/, "column"],
  [conifer, "cone"],
  [/willow|weeping/, "weeping"],
  [/\belm|zelkova/, "vase"],
  [/pear|poplar|aspen|birch|linden|hornbeam|sweetgum|tulip/, "oval"],
];

const heights: [RegExp, number][] = [
  [
    /lilac|serviceberry|apple|cherry|plum|peach|apricot|almond|hawthorn|dogwood|redbud|magnolia|smoketree|sumac|olive|hazel|nannyberry|spindle|buckthorn|peashrub|blackberry|devil|golden|japanese maple|amur maple/,
    8,
  ],
  [/pear|hornbeam|ironwood|blue beech|mountain ash|yew|juniper|mulberry/, 12],
  [/\boak|silver maple|plane|sycamore|tulip|coffeetree|pine|spruce/, 24],
];

const tints: [RegExp, ColorRepresentation][] = [
  [/crimson|schwedler|royalty|purple|japanese maple/, new Color(1.9, 0.2, 1.7)],
  [/sunburst/, new Color(1.5, 1.25, 0.6)],
  [/blue spruce/, new Color(1, 1.12, 2.6)],
];

const trunks: [RegExp, ColorRepresentation][] = [
  [/birch|aspen/, 0xe2ddd2],
  [/beech|hornbeam|serviceberry|magnolia|yellowwood/, 0x969488],
  [/cherry|plum|peach/, 0x6d5048],
];

function match<T>(entries: [RegExp, T][], label: string) {
  return entries.find(([pattern]) => pattern.test(label))?.[1];
}

export function species(name: string, family: string): Species {
  const label = `${name} ${family}`.toLowerCase();
  return {
    leaf: match(leaves, label) ?? "oval",
    habit: match(habits, label) ?? "round",
    mature: match(heights, label) ?? 18,
    tint: match(tints, label) ?? 0xffffff,
    smooth: match(trunks, label),
  };
}

/** The inventory records no heights. A tree gains height fast while thin and levels off at its mature size. */
export function estimateHeight(diameter: number, mature: number) {
  return 1.8 + (mature - 1.8) * (1 - Math.exp(-diameter / (mature * 1.7)));
}
