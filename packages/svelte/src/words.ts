// Written by scripts/svelte-from-solid.ts from packages/solid/src/words.tsx. Change that file and run `bun run svelte`.

export { default as WordsProvider } from "./words/WordsProvider.svelte";
export { useWords, type WordsProviderProps } from "./words/shared.ts";
export { ENGLISH, type Words } from "@risinghq/ui/words";
