// A number roll's cells, for any framework's markup. Each digit is a column
// that CSS slides to its value, so a new value rolls with no script running.
//
// The markup, inside [data-slot="roll"]:
//   [data-slot="visually-hidden"]  the value assistive tech reads
//   [data-slot="roll-value"]       aria-hidden; one element per cell:
//     [data-slot="roll-char"]                    a sign, separator or symbol
//     [data-slot="roll-digit"] style="--digit:N" a column holding 0 to 9

export type RollCell = {
  /**
   * Counted from the right, so a column keeps its element, and rolls, when
   * the value gains or loses digits on the left.
   */
  key: string;
  char: string;
  /** Set on a digit; the column slides to it. */
  digit?: number;
};

const DIGITS = /^[0-9]$/;

/** Splits formatted text into the cells a roll renders. */
export function rollCells(text: string): RollCell[] {
  const cells: RollCell[] = [];
  let place = 0;
  for (const char of [...text].reverse()) {
    if (DIGITS.test(char)) {
      cells.push({ key: `d${place}`, char, digit: Number(char) });
      place += 1;
    } else {
      cells.push({ key: `c${place}${char}`, char });
    }
  }
  return cells.reverse();
}

/** The ten faces of a digit column, top to bottom. */
export const ROLL_FACES = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
