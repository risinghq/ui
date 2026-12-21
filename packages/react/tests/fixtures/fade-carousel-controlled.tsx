import { useState } from "react";
import { createRoot } from "react-dom/client";

import { FadeCarousel } from "../../src/fade-carousel.tsx";

const slides = ["One", "Two", "Three"].map((label) => ({
  label,
  content: label,
}));

function Controlled() {
  const [playing, setPlaying] = useState(true);
  const [changes, setChanges] = useState<boolean[]>([]);
  return (
    <>
      <FadeCarousel
        label="Quotes"
        slides={slides}
        playing={playing}
        onPlayingChange={(next) => {
          setChanges((all) => [...all, next]);
          setPlaying(next);
        }}
        interval={200}
      />
      <button type="button" onClick={() => setPlaying(!playing)}>
        Toggle
      </button>
      <output>{changes.join()}</output>
    </>
  );
}

createRoot(document.querySelector("#root")!).render(<Controlled />);
