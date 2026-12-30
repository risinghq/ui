// The words the kit's parts say on their own, set once for an app. English
// without a provider.

import { ENGLISH, wordsOver, type Words } from "@risinghq/ui/words";
import { createContext, use, useMemo, type ReactNode } from "react";

export { ENGLISH, type Words } from "@risinghq/ui/words";

const WordsContext = createContext<Words>(ENGLISH);

/** The words in force where a part stands. */
export const useWords = (): Words => use(WordsContext);

export type WordsProviderProps = {
  /** The words to replace. The rest come from the provider around this one,
   * or are in English. */
  words?: Partial<Words>;
  children: ReactNode;
};

/** Sets the words of every part inside it. */
export function WordsProvider({ words, children }: WordsProviderProps) {
  const outer = useWords();
  const value = useMemo(() => wordsOver(outer, () => words), [outer, words]);
  return <WordsContext value={value}>{children}</WordsContext>;
}
