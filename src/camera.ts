import type { ImageSegmenter } from "@mediapipe/tasks-vision";

import type { Frame } from "./scene.ts";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
const MODEL =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite";

export type Camera = { next(): Frame | null; stop(): void };

/**
 * Opens the webcam and a person segmenter. The segmenter stands in for the
 * backdrop key, since a room is not a plain backdrop. It is loaded on demand
 * so the page costs nothing extra until the camera is used.
 */
export async function openCamera(): Promise<Camera> {
  const [stream, segmenter] = await Promise.all([
    navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: "user" },
    }),
    loadSegmenter(),
  ]);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;
  await video.play();

  let last = -1;
  return {
    next() {
      if (video.readyState < 2 || video.currentTime === last) return null;
      last = video.currentTime;
      const result = segmenter.segmentForVideo(video, performance.now());
      const masks = result.confidenceMasks ?? [];
      // The selfie model has one channel, the person's confidence.
      const mask = masks[0];
      const frame: Frame = {
        image: video,
        width: video.videoWidth,
        height: video.videoHeight,
        mirror: true,
        matte: mask
          ? {
              data: mask.getAsFloat32Array().slice(),
              width: mask.width,
              height: mask.height,
            }
          : undefined,
      };
      result.close();
      return frame;
    },
    stop() {
      for (const track of stream.getTracks()) track.stop();
      segmenter.close();
    },
  };
}

async function loadSegmenter(): Promise<ImageSegmenter> {
  const { FilesetResolver, ImageSegmenter } =
    await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks(WASM);
  return ImageSegmenter.createFromOptions(files, {
    baseOptions: { modelAssetPath: MODEL, delegate: "GPU" },
    runningMode: "VIDEO",
    outputConfidenceMasks: true,
    outputCategoryMask: false,
  });
}
