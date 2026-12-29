import { Icon } from "@risinghq/ui/solid/icon";
import { OrbitPicker } from "@risinghq/ui/solid/orbit-picker";
import {
  Bike,
  BookOpen,
  Camera,
  ChefHat,
  Clapperboard,
  Dumbbell,
  Flower2,
  Gamepad2,
  Music,
  Palette,
  Plane,
} from "lucide";
import { createSignal } from "solid-js";

const HOBBIES = [
  { value: "Photography", icon: Camera },
  { value: "Music", icon: Music },
  { value: "Reading", icon: BookOpen },
  { value: "Cycling", icon: Bike },
  { value: "Painting", icon: Palette },
  { value: "Games", icon: Gamepad2 },
  { value: "Cooking", icon: ChefHat },
  { value: "Training", icon: Dumbbell },
  { value: "Films", icon: Clapperboard },
  { value: "Travel", icon: Plane },
  { value: "Gardening", icon: Flower2 },
];

const plate = (index: number) =>
  ({
    display: "grid",
    "place-items": "center",
    "box-sizing": "border-box",
    width: "100%",
    height: "100%",
    border: "4px solid var(--surface-raised)",
    "border-radius": "inherit",
    background: `oklch(0.5 0.13 ${index * 33})`,
    color: "white",
    "box-shadow": "var(--shadow-2)",
    "font-size": "2.25rem",
  }) as const;

export default function Basic() {
  const [hobby, setHobby] = createSignal("Photography");

  return (
    <div style={{ "text-align": "center" }}>
      <OrbitPicker
        label="Hobby"
        value={hobby()}
        onValueChange={setHobby}
        options={HOBBIES.map(({ value, icon }, index) => ({
          value,
          label: value,
          content: () => (
            <span style={plate(index)}>
              <Icon icon={icon} />
            </span>
          ),
        }))}
      />
      <p style={{ margin: "1.25rem 0 0", "font-weight": "600" }}>{hobby()}</p>
    </div>
  );
}
