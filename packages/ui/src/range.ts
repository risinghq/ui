// What a native range input leaves to the page: where its fill ends, how its
// value reads, and word of a finished drag or a reset.

export type NumberFormat =
  | Intl.NumberFormatOptions
  | ((value: number) => string);

/** Where `value` lies between `min` and `max`, from 0 to 1. */
export function placeOf(value: number, min: number, max: number): number {
  return max > min ? Math.min(Math.max((value - min) / (max - min), 0), 1) : 0;
}

/** The value on the scale that is nearest to `value`. */
export function nearestStep(
  value: number,
  { min, max, step }: { min: number; max: number; step: number },
): number {
  // A range such as 0 to 10 in steps of 3 ends at 9. The small addition is for
  // steps such as 0.1, whose division falls just short.
  const last = Math.floor((max - min) / step + 1e-9);
  const count = Math.min(Math.max(Math.round((value - min) / step), 0), last);
  return Number((min + count * step).toFixed(10));
}

export const readNumber = (value: number, format: NumberFormat = {}) =>
  typeof format === "function"
    ? format(value)
    : new Intl.NumberFormat("en-US", format).format(value);

type RangeEvents = {
  /** A drag ended, or a key moved the value. */
  onCommit: (value: number) => void;
  /** The form went back to its first values. */
  onReset: (value: number) => void;
};

export function watchRange(
  input: HTMLInputElement,
  { onCommit, onReset }: RangeEvents,
): () => void {
  const { form } = input;
  let resetting: ReturnType<typeof setTimeout>;

  const commit = () => onCommit(Number(input.value));

  // The event comes before the form puts its values back.
  function reset() {
    resetting = setTimeout(() => onReset(Number(input.value)));
  }

  input.addEventListener("change", commit);
  form?.addEventListener("reset", reset);

  return () => {
    clearTimeout(resetting);
    input.removeEventListener("change", commit);
    form?.removeEventListener("reset", reset);
  };
}
