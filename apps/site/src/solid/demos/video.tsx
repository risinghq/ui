import { Video, VideoEmbed } from "@risinghq/ui/solid/video";

const PORTRAIT = { "--video-ratio": "9 / 16", width: "12rem" };

export function Videos() {
  return (
    <div style={{ display: "flex", gap: "1.5rem", "flex-wrap": "wrap" }}>
      <Video
        src="/hand/hand.mp4"
        poster="/hand/poster.jpg"
        label="Pause the hand"
        style={PORTRAIT}
      />
      <VideoEmbed
        src="/hand/hand.mp4"
        title="the hand"
        poster="/hand/poster.jpg"
        style={PORTRAIT}
      />
    </div>
  );
}
