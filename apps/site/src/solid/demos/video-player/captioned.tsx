import { VideoPlayer } from "@risinghq/ui/solid/video-player";

export default function Captioned() {
  return (
    <VideoPlayer
      src="/video/folders.mp4"
      poster="/video/folders.webp"
      captions="/video/folders.vtt"
      title="the folders video"
      seconds={15.4}
    />
  );
}
