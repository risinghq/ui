import { Button } from "@risinghq/ui/solid/button";
import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { spring } from "@risinghq/ui/spring";
import { Image, Link2, X } from "lucide";
import { createSignal } from "solid-js";

const PHOTO = "/photos/meadow.webp";
const { duration, easing } = spring({ duration: 570, bounce: 0.48 });

export default function Card() {
  const [open, setOpen] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  const show = (next: boolean) => {
    setCopied(false);
    setOpen(next);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(new URL(PHOTO, location.href).href);
    setCopied(true);
  };

  return (
    <div
      style={{ display: "grid", "place-items": "center", height: "19rem" }}
      onKeyDown={(event) => event.key === "Escape" && show(false)}
    >
      <Morph
        view={open() ? "code" : "button"}
        style={{
          background: "var(--surface-active)",
          "border-radius": open() ? "1.75rem" : "1.375rem",
          outline: "1px solid transparent",
          "--morph-duration": `${duration}ms`,
          "--morph-ease": easing,
          "--morph-in": "360ms",
          "--morph-blur": "10px",
          "--morph-press": open() ? "1" : "1.04",
        }}
        views={{
          button: () => (
            <Button variant="ghost" size="lg" onClick={() => show(true)}>
              <Icon icon={Image} /> Show the photo
            </Button>
          ),
          code: () => (
            <div
              data-group
              style={{ display: "grid", gap: "0.625rem", padding: "0.75rem" }}
            >
              <img
                src={PHOTO}
                alt="A meadow in flower"
                width="200"
                height="200"
                style={{ "object-fit": "cover", "border-radius": "1.125rem" }}
              />
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <Button style={{ flex: "1" }} onClick={copy}>
                  <Icon icon={Link2} /> {copied() ? "Copied" : "Copy link"}
                </Button>
                <Button aria-label="Close" onClick={() => show(false)}>
                  <Icon icon={X} />
                </Button>
              </div>
            </div>
          ),
        }}
      />
    </div>
  );
}
