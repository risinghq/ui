import { Icon } from "@risinghq/ui/solid/icon";
import { TitleBar } from "@risinghq/ui/solid/title-bar";
import { Pin, Share } from "lucide";
import { createSignal } from "solid-js";

const SAID: Record<string, string> = {
  pin: "Pinned",
  share: "Link copied",
};

export default function Basic() {
  const [said, setSaid] = createSignal("");

  return (
    <div
      style={{
        display: "grid",
        "grid-template-columns": "minmax(0, 1fr)",
        "justify-items": "center",
        gap: "1rem",
        "inline-size": "100%",
      }}
    >
      <TitleBar
        title="Lagoon walks"
        detail="Ines Prado"
        picture={() => <img src="/photos/lagoon.webp" alt="" />}
        actions={[
          { value: "pin", label: "Pin", icon: () => <Icon icon={Pin} /> },
          { value: "share", label: "Share", icon: () => <Icon icon={Share} /> },
        ]}
        onSelect={(value) => setSaid(SAID[value] ?? "")}
        onBack={() => setSaid("Back to the list")}
      />
      <output style={{ "min-block-size": "1.5em" }}>{said()}</output>
    </div>
  );
}
