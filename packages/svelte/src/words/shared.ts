import { type Words, ENGLISH } from "@risinghq/ui/words";

import type { Content } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/words.tsx. Change that file and run `bun run svelte`.
import { createContext, useContext } from "../part.ts";

export const WordsContext = createContext<Words>(ENGLISH);

/** The words in force where a part stands. Read one when it is drawn. */
export function useWords(): Words {
  return useContext(WordsContext);
}

export type WordsProviderProps = {
  /** The words to replace. The rest come from the provider around this one,
   * or are in English. */
  words?: Partial<Words>;
  children: Content;
};
