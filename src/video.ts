import type { Frame } from "./scene.ts";

export type Source = { next(): Frame | null; stop(): void };

/** The clip's open-hand moment, shown alone under reduced motion. */
const STILL_AT = 3;

/**
 * Plays a clip on a muted loop. Under reduced motion it holds one frame, so
 * the page still shows a hand without movement.
 */
export async function openVideo(
  url: string,
  reducedMotion: boolean,
): Promise<Source> {
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;
  await new Promise<void>((resolve, reject) => {
    video.addEventListener("loadeddata", () => resolve(), { once: true });
    video.addEventListener(
      "error",
      () => reject(new Error(`Could not load ${url}`)),
      { once: true },
    );
  });
  if (reducedMotion) video.currentTime = STILL_AT;
  else await video.play();

  let last = -1;
  return {
    next() {
      if (video.readyState < 2 || video.currentTime === last) return null;
      last = video.currentTime;
      return {
        image: video,
        width: video.videoWidth,
        height: video.videoHeight,
      };
    },
    stop() {
      video.pause();
      video.removeAttribute("src");
      video.load();
    },
  };
}
