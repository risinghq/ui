import { Audio, AudioTranscript } from "@risinghq/ui/solid/audio";

export default function Transcript() {
  return (
    <Audio src="/audio/editors.mp3" title="the excerpt" seconds={40.5}>
      <AudioTranscript
        turns={[
          {
            at: 0.6,
            who: "Iris Calloway",
            text: "This is The Long Answer. I'm Iris Calloway. My guest today is Mara Lindqvist, who has edited a magazine for nineteen years. Mara, welcome.",
          },
          {
            at: 10.48,
            who: "Mara Lindqvist",
            text: "Thank you, Iris. I'm glad to be here, though I warn you, I talk in long sentences and then cut them.",
          },
          {
            at: 16.5,
            who: "Iris Calloway",
            text: "Let's start there. You've said the first cut is always the hardest one. Why?",
          },
          {
            at: 21.13,
            who: "Mara Lindqvist",
            text: "Because the first cut is the one the writer loves. Every draft has a sentence the writer is proud of. Very often it's the sentence that does the least work.",
          },
        ]}
      />
    </Audio>
  );
}
