import {
  imageSource,
  videoSource,
  type AsciiSource,
  type AsciiStage,
} from "@risinghq/ui/ascii";
import { Ascii } from "@risinghq/ui/solid/ascii";
import { SegmentedControl } from "@risinghq/ui/solid/choice";
import { FileDrop } from "@risinghq/ui/solid/file-drop";
import { Walkthrough } from "@risinghq/ui/solid/walkthrough";
import { For, createSignal, onSettled } from "solid-js";

import { openCamera } from "../hand/camera.ts";
import { ae, web } from "./notes.ts";

const CLIP = "/hand/hand.mp4";
const CAMERA_LOADING = "Loading the camera and the segmenter…";

type Input = "Clip" | "Camera" | "Photo";

/** Each call starts a new turn and returns whether that turn is still the
 *  latest one. */
function newest() {
  let turns = 0;
  return () => {
    const turn = ++turns;
    return () => turn === turns;
  };
}

/** Every canvas shares one source, so the pipeline runs once per frame. */
export function AsciiWalkthrough() {
  const [source, setSource] = createSignal<AsciiSource | null>(null);
  const [input, setInput] = createSignal<Input>("Clip");
  const [status, setStatus] = createSignal("");
  // A slow open that a later switch overtook is dropped.
  const begin = newest();

  /** Shows the next input once it is ready; the current one plays until then. */
  async function switchTo(
    next: Input,
    open: () => Promise<AsciiSource>,
    loading = "",
  ) {
    const current = begin();
    setInput(next);
    setStatus(loading);
    const opened = await open();
    await opened.ready.catch((error: unknown) => {
      opened.stop();
      throw error;
    });
    if (!current()) {
      opened.stop();
      return;
    }
    source()?.stop();
    setSource(opened);
    if (loading) setStatus("");
  }

  const fail = (err: unknown) =>
    setStatus(err instanceof Error ? err.message : String(err));

  const playClip = () =>
    void switchTo("Clip", async () => videoSource(CLIP)).catch(fail);

  function pick(value: string | null) {
    if (value === "Clip") playClip();
    if (value !== "Camera") return;
    switchTo("Camera", openCamera, CAMERA_LOADING).catch((error: unknown) => {
      // A later choice has already moved on from the camera.
      if (input() !== "Camera") return;
      playClip();
      setStatus(
        `Camera unavailable: ${error instanceof Error ? error.message : String(error)}`,
      );
    });
  }

  function upload(files: File[]) {
    const file = files[0];
    if (!file) return;
    switchTo("Photo", async () =>
      imageSource(await createImageBitmap(file)),
    ).catch(fail);
  }

  onSettled(() => {
    playClip();
    return () => {
      begin();
      source()?.stop();
    };
  });

  const canvas = (stage: AsciiStage, label: string, band = 0) => (
    <Ascii
      source={source()}
      stage={stage}
      band={band}
      pointer={false}
      reveal={false}
      maxWidth={1200}
      aria-label={label}
    />
  );
  const bands = (stage: AsciiStage, label: string) => (
    <For each={[3, 2, 1, 0]}>
      {(band) => canvas(stage, `${label}, band ${4 - band}`, band)}
    </For>
  );

  return (
    <div class="ui-stack">
      <div class="ui-cluster">
        <SegmentedControl
          aria-label="Source"
          options={["Clip", "Camera"]}
          value={input() === "Photo" ? null : input()}
          onValueChange={pick}
        />
        <FileDrop
          label="Your photo"
          title="Drop a photo here"
          accept="image/*"
          onValueChange={upload}
        />
      </div>
      <p role="status">{status()}</p>
      <Walkthrough
        label="How the ASCII hand is built"
        steps={[
          {
            title: "Start from footage",
            text: "The effect reads brightness and nothing else. A hand on a plain backdrop, lit from one side, gives the clearest tones.",
            notes: [
              ae("Import the footage."),
              web(
                <>
                  Play a muted, looping video. On each new frame, draw it into a
                  360 px canvas and read its pixels with{" "}
                  <code>getImageData</code>.
                </>,
              ),
            ],
            pill: "Footage in!",
            figure: canvas("source", "The source footage"),
          },
          {
            title: "Remove the background",
            text: "Every later step thresholds brightness. A white backdrop would land in the brightest band, so it has to go first.",
            notes: [
              ae("Roto Brush or a key."),
              web(
                "Fit a smooth curve to each side of the frame and blend the four into a backdrop that may darken across the shot. A pixel's alpha rises with its colour distance from it, and holes inside the hand are filled. The camera uses MediaPipe's person segmenter instead, since a room is not a plain backdrop.",
              ),
            ],
            pill: "Background removed!",
            figure: canvas("keyed", "The footage with its backdrop removed"),
          },
          {
            title: "Extract four bands",
            text: "Split the hand into four brightness ranges, from highlights to shadows.",
            notes: [
              ae(
                "Four copies of the layer, each with Extract and its own black and white points.",
              ),
              web(
                "Average each grid cell, then cut at quantiles of the cells inside the matte. Each band doubles the one below it, so the brightest covers about half the hand, whatever the exposure.",
              ),
            ],
            pill: '"Extract" applied!',
            figure: bands("band", "Brightness band"),
          },
          {
            title: "One glyph per band",
            text: "Pick a glyph for each band. Denser glyphs read brighter, so the filled dot takes the highlights and the slash takes the shadows.",
            notes: [
              ae("A tiled text layer for each glyph."),
              web(
                "Render each glyph once into a sprite and stamp it on every cell.",
              ),
            ],
            pill: "Glyphs tiled!",
            figure: bands("tile", "Glyph tile"),
          },
          {
            title: "Set to matte",
            text: "Cut each glyph tile with its band, so a glyph shows only where its tone is.",
            notes: [
              ae("Set Matte on each tile, with its band as the matte layer."),
              web("Stamp a band's glyph only on that band's cells."),
            ],
            pill: "Set to Matte!",
            figure: bands("matted", "Matted glyphs"),
          },
          {
            title: "Stack them",
            text: "Composite the four matted tiles. A blue rim on the lit edge separates the hand from the dark.",
            notes: [
              ae("Stack the layers and add a stroked edge."),
              web(
                "One pass over the grid. Each glyph's opacity follows its cell's brightness, which keeps a soft falloff inside each band. The first two cells of each row's left edge turn solid blue, darker on the inside, and a row narrower than a palm keeps its glyphs, so the rim stays off the fingers.",
              ),
            ],
            pill: "Final Result!",
            figure: canvas("final", "The four matted tiles stacked"),
          },
        ]}
      />
    </div>
  );
}
