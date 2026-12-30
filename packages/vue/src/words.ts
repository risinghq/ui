// The words the kit's parts say on their own, set once for an app. English
// without a provider.

import { ENGLISH, wordsOver, type Words } from "@risinghq/ui/words";
import {
  defineComponent,
  inject,
  provide,
  type InjectionKey,
  type PropType,
} from "vue";

export { ENGLISH, type Words } from "@risinghq/ui/words";

/** An app of Vapor parts, which has no WordsProvider, provides its list by
 * this key: `app.provide(WORDS, SPANISH)`. */
export const WORDS: InjectionKey<Words> = Symbol("words");

/** The words in force where a part stands. */
export const useWords = (): Words => inject(WORDS, ENGLISH);

export type WordsProviderProps = {
  /** The words to replace. The rest come from the provider around this one,
   * or are in English. */
  words?: Partial<Words>;
};

/** Sets the words of every part inside it. */
export const WordsProvider = defineComponent({
  name: "WordsProvider",
  props: { words: Object as PropType<WordsProviderProps["words"]> },
  setup(props, { slots }) {
    provide(
      WORDS,
      wordsOver(useWords(), () => props.words),
    );
    return () => slots.default?.();
  },
});
