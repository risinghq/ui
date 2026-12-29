import { Button } from "@risinghq/ui/solid/button";
import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { CornerUpLeft } from "lucide";
import { For, Show, createSignal } from "solid-js";

/** What each name opens. A name with no entry is a link. */
const inside: Record<string, string[]> = {
  Menu: ["Products", "Journal", "Garden", "Company"],
  Products: ["Kitchen", "Lighting", "Workshop"],
  Garden: ["Seeds", "Tools", "Pots", "Compost"],
  Tools: ["Spades", "Shears", "Gloves"],
  Company: ["About", "Jobs"],
};

const row = {
  display: "flex",
  height: "2.25rem",
  "padding-inline": "0.5rem",
  "font-size": "1.25rem",
  "font-weight": "550",
} as const;

export default function Drill() {
  const [path, setPath] = createSignal(["Menu"]);
  const at = () => path().at(-1)!;

  const draw = (name: string) => () => (
    <div data-group>
      <Show when={name !== "Menu"}>
        <Button
          variant="ghost"
          data-share={name}
          aria-label={`Back from ${name}`}
          style={{ ...row, position: "relative", color: "var(--fg-muted)" }}
          onClick={() => setPath((names) => names.slice(0, -1))}
        >
          <Icon
            icon={CornerUpLeft}
            style={{ position: "absolute", "inset-inline-end": "100%" }}
          />
          {name}
        </Button>
      </Show>
      <For each={inside[name]}>
        {(item) => (
          <Button
            variant="ghost"
            data-share={item}
            style={{
              ...row,
              "margin-inline-start": name === "Menu" ? "0" : "1rem",
            }}
            onClick={() => inside[item] && setPath((names) => [...names, item])}
          >
            {item}
          </Button>
        )}
      </For>
    </div>
  );

  return (
    <nav
      aria-label="Shop"
      style={{
        display: "grid",
        "align-items": "center",
        width: "11rem",
        height: "17rem",
        margin: "auto",
      }}
    >
      <Morph
        carry
        view={at()}
        style={{
          "--morph-x": "0",
          "--morph-out": "300ms",
          "--morph-overflow": "visible",
        }}
        views={Object.fromEntries(
          Object.keys(inside).map((name) => [name, draw(name)]),
        )}
      />
    </nav>
  );
}
