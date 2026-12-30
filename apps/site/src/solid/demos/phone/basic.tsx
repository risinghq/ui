import { ChipPicker } from "@risinghq/ui/solid/chip-picker";
import { Phone } from "@risinghq/ui/solid/phone";
import { createSignal } from "solid-js";

const SCREENS = [
  { value: "photo", label: "Photo" },
  { value: "page", label: "Page" },
];

export default function Basic() {
  const [screen, setScreen] = createSignal("photo");

  return (
    <div style={{ display: "grid", gap: "1.25rem", "justify-items": "center" }}>
      <Phone
        tone={screen() === "photo" ? "light" : "dark"}
        style={{ "--phone-width": "17rem" }}
      >
        {screen() === "photo" ? (
          <img
            src="/photos/lagoon.webp"
            alt="A lagoon at dusk"
            style={{
              display: "block",
              "inline-size": "100%",
              "block-size": "100%",
              "object-fit": "cover",
            }}
          />
        ) : (
          <div style={{ padding: "calc(var(--phone-top) + 1rem) 1.25rem" }}>
            <strong>Lagoon walks</strong>
            <p>Three hours, mostly flat.</p>
          </div>
        )}
      </Phone>
      <ChipPicker
        label="Screen"
        options={SCREENS}
        value={screen()}
        onValueChange={setScreen}
      />
    </div>
  );
}
