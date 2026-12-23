import { Audio, AudioChapters } from "@risinghq/ui/solid/audio";

export default function Chapters() {
  return (
    <Audio src="/audio/editors.mp3" title="the excerpt" seconds={40.5}>
      <AudioChapters
        chapters={[
          { at: 0.6, title: "Welcome" },
          { at: 16.5, title: "The first cut" },
        ]}
      />
    </Audio>
  );
}
