/**
 * lightningcss's `transform` with a source map that stays in step with the
 * sheet it prints. lightningcss (1.33) copies a line break inside a value, as
 * in a `color-mix()` written over three lines, and does not count it, so its
 * map falls a line behind there and leads every later rule to the wrong line
 * or to none.
 */
import {
  decode,
  encode,
  type SourceMapSegment,
} from "@jridgewell/sourcemap-codec";
import { transform, type CustomAtRules, type Visitor } from "lightningcss";

export interface Mapped {
  code: string;
  map: string;
}

/** Where a place is, both from 0. */
interface Position {
  line: number;
  column: number;
}

/** An escaped line break joins two lines of a string, so it has to stay. */
const LINE_BREAK = /(?<!\\)[\n\r\f]/g;

/**
 * Compiles a sheet whose line breaks are blanked, which leaves lightningcss
 * none to miscount. A blank takes the place of one character, so an offset in
 * the blanked sheet is the same offset in the source.
 */
export function compileMapped(
  filename: string,
  source: string,
  visitor: Visitor<CustomAtRules>,
): Mapped {
  const blanked = source.replaceAll(LINE_BREAK, " ");
  const blankedLines = lineStarts(blanked);
  const sourceLines = lineStarts(source);
  const inSource = ({ line, column }: Position) =>
    positionOf(blankedLines[line]! + column, sourceLines);

  const compiled = compileBlanked(filename, blanked, visitor, inSource);
  const map = JSON.parse(compiled.map!.toString()) as { mappings: string };
  const mappings = decode(map.mappings).map((segments) =>
    segments.map((segment): SourceMapSegment => {
      if (segment.length === 1) return segment;

      const [printed, file, line, column] = segment;
      const written = inSource({ line, column });
      return [printed, file, written.line, written.column];
    }),
  );

  return {
    code: compiled.code.toString(),
    map: JSON.stringify({
      ...map,
      sourcesContent: [source],
      mappings: encode(mappings),
    }),
  };
}

/** Compiles, and moves the place a syntax error names back to the source. */
function compileBlanked(
  filename: string,
  blanked: string,
  visitor: Visitor<CustomAtRules>,
  inSource: (position: Position) => Position,
) {
  try {
    return transform({
      filename,
      code: Buffer.from(blanked),
      sourceMap: true,
      visitor,
    });
  } catch (error) {
    // lightningcss counts the lines and columns of an error from 1.
    const { loc } = error as { loc?: Position };
    if (loc) {
      const written = inSource({ line: loc.line - 1, column: loc.column - 1 });
      loc.line = written.line + 1;
      loc.column = written.column + 1;
    }
    throw error;
  }
}

function lineStarts(text: string): number[] {
  return [0, ...[...text.matchAll(/\n/g)].map(({ index }) => index + 1)];
}

function positionOf(offset: number, starts: number[]): Position {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (starts[middle]! <= offset) low = middle;
    else high = middle - 1;
  }

  return { line: low, column: offset - starts[low]! };
}
