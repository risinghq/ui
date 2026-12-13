import { PolaroidStack } from "@risinghq/ui/solid/motifs";

export function Polaroids() {
  return (
    <div style={{ "padding-block": "var(--space-6)" }}>
      <PolaroidStack
        label="Hand study"
        photos={[
          { src: "/photos/hand-1.jpg", alt: "A hand turning", caption: "1s" },
          { src: "/photos/hand-3.jpg", alt: "An open palm", caption: "3s" },
          { src: "/photos/hand-5.jpg", alt: "A hand closing", caption: "5s" },
        ]}
      />
    </div>
  );
}
