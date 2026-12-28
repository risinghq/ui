// Two buttons, each of which opens into two choices and a way back: its pill
// and the other's move apart, and a third comes out between them. The theme's
// split-actions.css paints and moves it.
//
// The markup, inside the root. Three rows lie over each other, and give the
// sizes of the pills in each state:
//   path[data-slot="split-actions-shell"]     the outline, drawn here
//   [data-slot="split-actions-row"][data-of="rest"]    the two buttons
//   [data-slot="split-actions-row"][data-of="first"]   choice, choice, back
//   [data-slot="split-actions-row"][data-of="second"]  back, choice, choice
// A choice has its value in data-value, and a way back has data-back. The root
// carries data-state: "first", "second", or none at rest, and data-ready once
// the outline is drawn. Each button rides on its pill: its place and what is
// cut from it are written here on every frame.

import {
  drawWhileMoving,
  joinedPills,
  neckReach,
  type Pill,
} from "./joined-pills.ts";

export type SplitActionsWork = {
  /** Runs with the value of the choice that was pressed. */
  onSelect: (value: string) => void;
};

type Side = "first" | "second";

/** Where the third pill of a row turned round last, and how open it was. */
type Turn = { middle: number; at: number };

const SIDES: Side[] = ["first", "second"];

// Parts of the buttons' height.
/** How far the third pill starts from its place, towards the way back. */
const START = 0.25;
/** The radius of the neck while two pills still touch. */
const NECK = 0.2;
/** The same between the two buttons, which only brush each other. */
const BRUSH = 0.05;

/**
 * The part of the gap at which the neck breaks. The third pill comes closer
 * again as it springs back, and must not join a second time.
 */
const BROKEN = 0.55;

/** The size of the third pill as it starts. */
const SMALL = 0.28;

/** The size of what is on the pressed button's pill, as it comes or goes. */
const SHRUNK = 0.25;

/** How far it goes past its place as it springs, as a part of its way. */
const MOST_PASSED = 1.2;

/** A double click ends where it began: its second press picks nothing. */
const DOUBLE_PRESS = 400;

const middleOf = ({ left, width }: Pill) => left + width / 2;

const gapOf = (a: Pill, b: Pill) =>
  Math.max(b.left - a.left - a.width, a.left - b.left - b.width);

/** Starts the buttons in `root`. Returns the teardown. */
export function splitActions(
  root: HTMLElement,
  read: () => SplitActionsWork,
): () => void {
  const shell = root.querySelector<SVGPathElement>(
    '[data-slot="split-actions-shell"]',
  )!;
  const rowOf = (of: string) =>
    root.querySelector<HTMLElement>(
      `[data-slot="split-actions-row"][data-of="${of}"]`,
    )!;
  const buttonsOf = (of: string) => [
    ...rowOf(of).querySelectorAll<HTMLElement>("button"),
  ];
  const listening = new AbortController();
  const options = { signal: listening.signal };
  let openedAt = 0;
  let height = 0;
  let total = 0;
  let isRtl = false;
  /** Each button's place at rest in its own row, from the start. */
  const places = new Map<HTMLElement, Pill>();
  const turns: Partial<Record<Side, Turn>> = {};

  const stateOf = () => root.dataset.state as Side | undefined;

  function openness(): Record<Side, number> {
    const style = getComputedStyle(root);
    const amountOf = (side: Side) =>
      Number(style.getPropertyValue(`--rising-actions-${side}`));
    return { first: amountOf("first"), second: amountOf("second") };
  }

  const placesOf = (of: string) =>
    buttonsOf(of).map((button) => places.get(button)!);

  /** The two outer pills now, between their places in the three rows. */
  function outerPills(open: Record<Side, number>): [Pill, Pill] {
    const rows = {
      rest: placesOf("rest"),
      first: placesOf("first"),
      second: placesOf("second"),
    };
    const between = (index: number) => {
      const at = (row: Pill[], key: "left" | "width") => row.at(index)![key];
      const mixed = (key: "left" | "width") =>
        at(rows.rest, key) +
        (at(rows.first, key) - at(rows.rest, key)) * open.first +
        (at(rows.second, key) - at(rows.rest, key)) * open.second;
      return { left: mixed("left"), width: mixed("width"), height };
    };
    return [between(0), between(-1)];
  }

  /** Where the third pill comes from as it opens. */
  function originOf(side: Side): number {
    const towards = side === "first" ? 1 : -1;
    return middleOf(placesOf(side)[1]!) + towards * START * height;
  }

  /**
   * The third pill. It comes out beside the way back, and leaves towards the
   * button that opened it.
   */
  function thirdPill(side: Side, open: number): Pill {
    const place = placesOf(side)[1]!;
    const isOpening = stateOf() === side;
    const goal = isOpening
      ? middleOf(place)
      : middleOf(placesOf("rest")[SIDES.indexOf(side)]!);
    const goalAt = isOpening ? 1 : 0;
    const from = turns[side] ?? { middle: originOf(side), at: 0 };
    // One that turns round close to its place would shoot past it.
    const way = Math.min((open - from.at) / (goalAt - from.at), MOST_PASSED);
    const middle = from.middle + (goal - from.middle) * way;
    const size = SMALL + (1 - SMALL) * open;
    return {
      left: middle - (place.width * size) / 2,
      width: place.width * size,
      height: height * size,
    };
  }

  /** The outline of two pills, of which `twin` leaves `main` at either side. */
  function join(main: Pill, twin: Pill, reach: number): string {
    const isAtLeft = middleOf(twin) < middleOf(main);
    const turned = (pill: Pill) =>
      isAtLeft ? { ...pill, left: total - pill.left - pill.width } : pill;
    const mirror = isAtLeft === isRtl ? undefined : total;
    return joinedPills(turned(main), turned(twin), reach, mirror);
  }

  /** Moves a button onto its pill, and cuts what lies beyond it. */
  function ride(button: HTMLElement, pill: Pill) {
    const place = places.get(button)!;
    const shift = pill.left - place.left;
    const beyond = place.width - pill.width;
    button.style.scale = "";
    if (Math.abs(shift) < 0.05 && Math.abs(beyond) < 0.05) {
      button.style.translate = "";
      button.style.clipPath = "";
      return;
    }
    button.style.translate = `${isRtl ? -shift : shift}px`;
    const [right, left] = isRtl ? [0, beyond] : [beyond, 0];
    button.style.clipPath = `inset(0 ${right}px 0 ${left}px round ${height / 2}px)`;
  }

  /** Keeps a button in the middle of its pill, at a size of its own. */
  function carry(button: HTMLElement, pill: Pill, size: number) {
    const place = places.get(button)!;
    const shift = middleOf(pill) - middleOf(place);
    button.style.clipPath = "";
    button.style.translate = shift ? `${isRtl ? -shift : shift}px` : "";
    button.style.scale = size === 1 ? "" : String(size);
  }

  function draw() {
    if (!height) return;
    const open = openness();
    const [start, end] = outerPills(open);
    const [first, second] = placesOf("rest") as [Pill, Pill];
    const gap = gapOf(first, second);
    const side = open.second > open.first ? "second" : "first";
    const third = thirdPill(side, open[side]);

    const back = side === "first" ? end : start;
    const other = side === "first" ? start : end;
    const isOpening = stateOf() === side;
    const near =
      isOpening || gapOf(third, back) < gapOf(third, other) ? back : other;
    const alone = near === back ? other : back;
    const isGone = open[side] <= 0;

    shell.setAttribute(
      "d",
      isGone || gapOf(start, end) < gap
        ? join(start, end, BRUSH * height)
        : join(near, third, reachOf(near, third, gap)) + join(alone, alone, 0),
    );

    const sizeAt = (amount: number) => SHRUNK + (1 - SHRUNK) * amount;
    const pills = [start, end];
    SIDES.forEach((one, index) => {
      const button = buttonsOf("rest")[index]!;
      const row = buttonsOf(one);
      const choice = row.at(-index)!;
      const wayBack = row.at(index - 1)!;

      // The pressed button shrinks away under its choice. The other one stays
      // as it is under the way back.
      if (one === side) carry(button, pills[index]!, sizeAt(1 - open[one]));
      else ride(button, pills[index]!);
      carry(choice, pills[index]!, sizeAt(open[one]));
      ride(wayBack, pills[1 - index]!);
    });
    carry(buttonsOf(side)[1]!, third, third.height / height);
  }

  function reachOf(main: Pill, twin: Pill, gap: number): number {
    const [left, right] =
      middleOf(main) < middleOf(twin) ? [main, twin] : [twin, main];
    return neckReach(left, right, NECK * height, gap * BROKEN);
  }

  /** Has the third pill go on from where it is as it turns round. */
  function turn(side: Side) {
    const at = openness()[side];
    // It is out of sight there, and starts afresh.
    if (at < 0.02) delete turns[side];
    else turns[side] = { middle: middleOf(thirdPill(side, at)), at };
  }

  function show(side: Side | undefined) {
    const turning = side ?? stateOf();
    if (turning) turn(turning);

    if (side) root.dataset.state = side;
    else delete root.dataset.state;
    rowOf("rest").inert = side !== undefined;
    for (const one of SIDES) rowOf(one).inert = one !== side;
  }

  function choose(side: Side, event: MouseEvent) {
    openedAt = event.timeStamp;
    show(side);
    rowOf(side)
      .querySelector<HTMLElement>("button[data-value]")!
      .focus({ preventScroll: true });
  }

  function close() {
    const from = stateOf();
    if (!from) return;
    const hadFocus = root.contains(document.activeElement);
    show(undefined);
    if (hadFocus)
      buttonsOf("rest")[SIDES.indexOf(from)]!.focus({ preventScroll: true });
  }

  function press(event: MouseEvent) {
    const button = (event.target as Element).closest<HTMLElement>("button");
    if (!button) return;
    const at = buttonsOf("rest").indexOf(button);
    if (at >= 0) return choose(SIDES[at]!, event);
    if (event.timeStamp - openedAt < DOUBLE_PRESS) return;
    const { value } = button.dataset;
    close();
    if (value !== undefined) read().onSelect(value);
  }

  const measuring = new ResizeObserver(() => {
    isRtl = getComputedStyle(root).direction === "rtl";
    total = root.offsetWidth;
    height = rowOf("rest").offsetHeight;
    for (const of of ["rest", ...SIDES])
      for (const button of buttonsOf(of)) {
        const width = button.offsetWidth;
        const left = isRtl
          ? total - button.offsetLeft - width
          : button.offsetLeft;
        places.set(button, { left, width, height });
      }
    draw();
    root.setAttribute("data-ready", "");
  });
  measuring.observe(root);
  for (const of of ["rest", ...SIDES])
    for (const button of buttonsOf(of)) measuring.observe(button);
  const stopDrawing = drawWhileMoving(root, draw);

  root.addEventListener("click", press, options);
  root.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !stateOf()) return;
      // A dialog around the buttons stays open.
      event.preventDefault();
      event.stopPropagation();
      close();
    },
    options,
  );
  root.addEventListener(
    "focusout",
    ({ relatedTarget }) => {
      if (relatedTarget instanceof Node && !root.contains(relatedTarget))
        close();
    },
    options,
  );
  document.addEventListener(
    "pointerdown",
    ({ target }) => {
      if (!root.contains(target as Node)) close();
    },
    options,
  );

  return () => {
    listening.abort();
    measuring.disconnect();
    stopDrawing();
    show(undefined);
    root.removeAttribute("data-ready");
  };
}
