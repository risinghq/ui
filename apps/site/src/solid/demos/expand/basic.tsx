import { Button } from "@risinghq/ui/solid/button";
import { Expand } from "@risinghq/ui/solid/expand";
import { createSignal } from "solid-js";

const photo = () => <img src="/photos/lagoon.webp" alt="" />;

export default function Basic() {
  const [open, setOpen] = createSignal(false);
  let card!: HTMLButtonElement;

  return (
    <>
      <button
        type="button"
        aria-label="Open the lagoon"
        ref={(el) => (card = el)}
        onClick={() => setOpen(true)}
        style={{
          display: "block",
          width: "min(100%, 15rem)",
          "aspect-ratio": "4 / 3",
          "margin-inline": "auto",
          padding: "0",
          overflow: "hidden",
          border: "0",
          "border-radius": "1.25rem",
          cursor: "zoom-in",
        }}
      >
        <img
          src="/photos/lagoon.webp"
          alt=""
          style={{ width: "100%", height: "100%", "object-fit": "cover" }}
        />
      </button>

      <Expand
        label="The lagoon"
        open={open()}
        onOpenChange={setOpen}
        from={() => card}
        picture={photo}
        style={{ "--expand-fg": "white" }}
      >
        <div
          data-arrive
          style={{
            display: "grid",
            "align-content": "space-between",
            "justify-items": "start",
            "box-sizing": "border-box",
            "min-height": "100%",
            padding: "1.25rem",
            background: "linear-gradient(transparent 55%, rgb(0 0 0 / 0.65))",
          }}
        >
          <Button onClick={() => setOpen(false)}>Close</Button>
          <div>
            <h3 style={{ margin: "0", "font-size": "2rem" }}>The lagoon</h3>
            <p style={{ margin: "0.5rem 0 0" }}>
              Calm water until noon. Bring a hat.
            </p>
          </div>
        </div>
      </Expand>
    </>
  );
}
