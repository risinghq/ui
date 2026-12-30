// The words the kit's parts say on their own, set once for an app. English
// without a provider.

import { ENGLISH, wordsOver, type Words } from "@risinghq/ui/words";
import type { JSX } from "@solidjs/web";
import { createContext, useContext } from "solid-js";

export { ENGLISH, type Words } from "@risinghq/ui/words";

const WordsContext = createContext<Words>(ENGLISH);

/** The words in force where a part stands. Read one when it is drawn. */
export function useWords(): Words {
  return useContext(WordsContext);
}

export type WordsProviderProps = {
  /** The words to replace. The rest come from the provider around this one,
   * or are in English. */
  words?: Partial<Words>;
  children: JSX.Element;
};

/** Sets the words of every part inside it. */
export function WordsProvider(props: WordsProviderProps): JSX.Element {
  const words = wordsOver(useWords(), () => props.words);
  return <WordsContext value={words}>{props.children}</WordsContext>;
}
