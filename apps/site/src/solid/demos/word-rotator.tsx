import { WordRotator } from "@risinghq/ui/solid/motifs";

export function Rotators() {
  return (
    <p style={{ "font-size": "var(--text-xl)", margin: 0 }}>
      One kit for{" "}
      <strong>
        <WordRotator words={["schools", "labs", "shops", "clinics"]} />
      </strong>
    </p>
  );
}
