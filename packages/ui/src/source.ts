// Where a scene's pixels come from: a clip, an image or a camera. One source
// can feed many canvases: they all read the same frame object, so the work on a
// frame runs once per frame.

import { motionAllowed, onMotionChange } from "./motion.ts";

export type SourceFrame = {
  image: CanvasImageSource;
  width: number;
  height: number;
  /** Flip horizontally, as a selfie camera does. */
  mirror?: boolean;
  /** Foreground confidence per pixel, 0..1. It replaces the backdrop key. */
  matte?: { data: Float32Array; width: number; height: number };
};

export type Source = {
  /** Settles when the first frame can be read; rejects when loading fails. */
  ready: Promise<void>;
  /**
   * The newest frame, or null before the first. It returns the same object
   * until the pixels change, so a frame's identity is its version.
   */
  frame(): SourceFrame | null;
  /**
   * Calls `fn` when a frame arrives that a running frame loop would not pick
   * up, such as a seek finished while motion is off. Returns the unsubscribe.
   */
  onFrame(fn: () => void): () => void;
  stop(): void;
};

const VIDEO = /\.(mp4|webm|mov|m4v|ogv)$/i;

/** A video for a video file's URL, an image for any other. */
export function urlSource(url: string): Source {
  const path = new URL(url, document.baseURI).pathname;
  return VIDEO.test(path) ? videoSource(url) : imageSource(url);
}

function listeners() {
  const set = new Set<() => void>();
  return {
    add(fn: () => void) {
      set.add(fn);
      return () => void set.delete(fn);
    },
    emit() {
      for (const fn of set) fn();
    },
  };
}

/**
 * A muted looping clip. While motion is off it holds the frame at `still`
 * seconds, so the scene still shows the subject without movement; it follows
 * the motion switches as they change.
 */
export function videoSource(
  url: string,
  { still = 3 }: { still?: number } = {},
): Source {
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";
  video.crossOrigin = "anonymous";
  video.src = url;
  const frames = listeners();
  let current: SourceFrame | null = null;
  let loaded = false;

  function follow() {
    if (!loaded) return;
    if (motionAllowed()) {
      video.play().catch(() => {});
    } else {
      video.pause();
      video.currentTime = Math.min(still, video.duration || still);
    }
  }

  const ready = new Promise<void>((resolve, reject) => {
    video.addEventListener(
      "loadeddata",
      () => {
        loaded = true;
        follow();
        frames.emit();
        resolve();
      },
      { once: true },
    );
    video.addEventListener(
      "error",
      () => reject(new Error(`Could not load ${url}`)),
      { once: true },
    );
  });
  video.addEventListener("seeked", frames.emit);
  const offMotion = onMotionChange(follow);

  let stamp = -1;
  return {
    ready,
    frame() {
      if (video.readyState < 2) return current;
      if (stamp !== video.currentTime) {
        stamp = video.currentTime;
        current = {
          image: video,
          width: video.videoWidth,
          height: video.videoHeight,
        };
      }
      return current;
    },
    onFrame: frames.add,
    stop() {
      offMotion();
      video.removeEventListener("seeked", frames.emit);
      video.pause();
      video.removeAttribute("src");
      video.load();
    },
  };
}

/** A still image, from a URL or an image already in hand. */
export function imageSource(
  image: string | HTMLImageElement | ImageBitmap | HTMLCanvasElement,
): Source {
  const frames = listeners();
  let current: SourceFrame | null = null;

  function take(img: HTMLImageElement | ImageBitmap | HTMLCanvasElement) {
    const width =
      img instanceof HTMLImageElement ? img.naturalWidth : img.width;
    const height =
      img instanceof HTMLImageElement ? img.naturalHeight : img.height;
    current = { image: img, width, height };
  }

  let ready: Promise<void>;
  if (typeof image === "string") {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = image;
    ready = img.decode().then(
      () => {
        take(img);
        frames.emit();
      },
      () => {
        throw new Error(`Could not load ${image}`);
      },
    );
  } else {
    take(image);
    ready = Promise.resolve();
  }

  return {
    ready,
    frame: () => current,
    onFrame: frames.add,
    stop() {},
  };
}
