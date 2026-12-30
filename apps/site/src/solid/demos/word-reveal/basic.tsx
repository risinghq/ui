import { WordReveal } from "@risinghq/ui/solid/motifs";

export default function Basic() {
  return (
    <div
      class="ui-stack"
      style={{ height: "18rem", "overflow-y": "auto" }}
      tabindex="0"
      role="region"
      aria-label="Word reveal"
    >
      <p>Scroll this box.</p>
      <div style={{ height: "16rem" }} />
      <WordReveal as="h2" text="One kit for every brand we build" />
      <div style={{ height: "16rem" }} />
    </div>
  );
}
