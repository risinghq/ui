import { film, type Cue, type Film } from "@risinghq/ui/film";
import { Button } from "@risinghq/ui/solid/button";
import { StreamText } from "@risinghq/ui/solid/feedback";
import { ScrambleText } from "@risinghq/ui/solid/motifs";
import { For, createEffect, createSignal, onCleanup } from "solid-js";

import { output } from "./data/home.ts";

const tags = [
  { label: "Logo", bar: "18%" },
  { label: "Navigation", bar: "62%" },
  { label: "H1 Title", bar: "80%" },
  { label: "Description", bar: "92%" },
  { label: "CTA Button", bar: "30%" },
];

const chunk = 24;
const tagStep = 420;
const streamAt = tags.length * tagStep + 300;
const streamStep = 70;
const streamEnd = streamAt + Math.ceil(output.length / chunk) * streamStep;
const seenKey = "kiln:scrape-preview";

/** A page read tag by tag into the JSON it becomes. The film plays once a
 * session; Replay plays it again. */
export function ScrapePreview() {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [read, setRead] = createSignal(0);
  const [shown, setShown] = createSignal("");
  const [done, setDone] = createSignal(false);
  let movie: Film | undefined;

  const cues: Cue[] = [
    {
      at: 0,
      run: () => {
        setRead(0);
        setShown("");
        setDone(false);
      },
    },
    ...tags.map((_, i) => ({
      at: 300 + i * tagStep,
      run: () => setRead(i + 1),
    })),
    ...Array.from({ length: Math.ceil(output.length / chunk) }, (_, i) => ({
      at: streamAt + i * streamStep,
      run: () => setShown(output.slice(0, (i + 1) * chunk)),
    })),
    { at: streamEnd + 200, run: () => setDone(true) },
  ];

  createEffect(root, (el) => {
    if (!el || movie) return;
    const seen = sessionStorage.getItem(seenKey) === "1";
    sessionStorage.setItem(seenKey, "1");
    movie = film(el, { cues, autoplay: !seen });
    if (seen) for (const cue of cues) cue.run();
  });
  onCleanup(() => movie?.destroy());

  return (
    <div class="window" ref={setRoot}>
      <div class="window-bar">
        <span>example.com</span>
        <Button variant="ghost" size="sm" onClick={() => movie?.restart()}>
          Replay
        </Button>
      </div>
      <div class="preview">
        <div
          class="preview-page"
          role="img"
          aria-label="A web page read part by part: logo, navigation, title, description and button"
        >
          <For each={tags}>
            {(tag, i) => (
              <div class="preview-row">
                <span
                  class="preview-tag"
                  data-read={read() > i() ? "" : undefined}
                >
                  <ScrambleText
                    text={
                      read() > i() ? tag.label : "·".repeat(tag.label.length)
                    }
                  />
                </span>
                <span class="preview-bar" style={{ width: tag.bar }} />
              </div>
            )}
          </For>
        </div>
        <div class="preview-json">
          <StreamText
            as="div"
            class="mono"
            text={shown()}
            streaming={!done() && shown() !== ""}
          />
          <p class="toast" data-shown={done() ? "true" : "false"} role="status">
            {done() ? "Scrape completed" : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
