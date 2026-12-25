// The --motion-* tokens, each with a small scene that shows what it is for.

type Curve = { ease: string } | { bounce: number };

export type Purpose = {
  /** The token's name after `--motion-`. */
  value: string;
  label: string;
  hint: string;
  /** What the example transitions. */
  property: string;
  /** The token's duration in ms. A spring counts until it looks done. */
  duration: number;
  curve: Curve;
  from: Keyframe;
  to: Keyframe;
};

const RESTING = { translate: "0 0", scale: "1", opacity: 1 };

export const purposes: Purpose[] = [
  {
    value: "feedback",
    label: "A hover, a press or a colour",
    hint: "The answer to a hand, so it is almost instant.",
    property: "background-color",
    duration: 100,
    curve: { ease: "--ease-out" },
    from: { backgroundColor: "var(--surface-active)" },
    to: { backgroundColor: "var(--accent-fill)" },
  },
  {
    value: "enter",
    label: "Something appears",
    hint: "Starts fast, so it answers at once, and lands softly.",
    property: "translate",
    duration: 300,
    curve: { ease: "--ease-out" },
    from: { ...RESTING, translate: "0 1.5rem", opacity: 0 },
    to: RESTING,
  },
  {
    value: "leave",
    label: "Something goes away",
    hint: "Half as long as entering: the person has moved on.",
    property: "translate",
    duration: 150,
    curve: { ease: "--ease-out" },
    from: RESTING,
    to: { ...RESTING, translate: "0 1rem", opacity: 0 },
  },
  {
    value: "move",
    label: "Something changes place",
    hint: "Speeds up and slows down, so the eye can follow.",
    property: "translate",
    duration: 300,
    curve: { ease: "--ease-in-out" },
    from: { ...RESTING, translate: "-5rem 0" },
    to: { ...RESTING, translate: "5rem 0" },
  },
  {
    value: "slide",
    label: "A sheet or a panel slides in",
    hint: "A spring with no bounce, for a large surface.",
    property: "translate",
    duration: 300,
    curve: { bounce: 0 },
    from: { ...RESTING, translate: "14rem 0" },
    to: RESTING,
  },
  {
    value: "land",
    label: "A card is dropped or lands",
    hint: "Goes a touch past its place, as a thing with weight does.",
    property: "translate",
    duration: 300,
    curve: { bounce: 0.2 },
    from: { ...RESTING, translate: "0 -7rem" },
    to: RESTING,
  },
  {
    value: "pop",
    label: "A small reward",
    hint: "A clear bounce. Keep it small and rare.",
    property: "scale",
    duration: 300,
    curve: { bounce: 0.4 },
    from: { ...RESTING, scale: "0.6" },
    to: RESTING,
  },
];
