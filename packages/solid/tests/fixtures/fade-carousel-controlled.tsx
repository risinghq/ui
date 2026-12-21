import { render } from "@solidjs/web";
import { createSignal } from "solid-js";

import { FadeCarousel } from "../../src/fade-carousel.tsx";

const slides = ["One", "Two", "Three"].map((label) => ({
  label,
  content: label,
}));

function Controlled() {
  const [playing, setPlaying] = createSignal(true);
  const [changes, setChanges] = createSignal<boolean[]>([]);
  return (
    <>
      <FadeCarousel
        label="Quotes"
        slides={slides}
        playing={playing()}
        onPlayingChange={(next) => {
          setChanges((all) => [...all, next]);
          setPlaying(next);
        }}
        interval={200}
      />
      <button type="button" onClick={() => setPlaying(!playing())}>
        Toggle
      </button>
      <output>{changes().join()}</output>
    </>
  );
}

render(() => <Controlled />, document.querySelector("#root")!);
