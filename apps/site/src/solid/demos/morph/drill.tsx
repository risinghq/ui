import { Button } from "@risinghq/ui/solid/button";
import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { CornerUpLeft } from "lucide";
import { For, createSignal } from "solid-js";

/** What each name opens. A name with no entry is a link. */
const inside: Record<string, string[]> = {
  Menu: ["Products", "Journal", "Garden", "Company"],
  Products: ["Kitchen", "Lighting", "Workshop"],
  Garden: ["Seeds", "Tools", "Pots", "Compost"],
  Tools: ["Spades", "Shears", "Gloves"],
  Company: ["About", "Jobs"],
};

const parentOf = (name: string) =>
  Object.keys(inside).find((parent) => inside[parent]!.includes(name));

/** The names opened on the way to `name`, itself last. The menu is not one. */
function wayTo(name: string): string[] {
  const parent = parentOf(name);
  return parent ? [...wayTo(parent), name] : [];
}

const row = {
  display: "flex",
  height: "2.25rem",
  "padding-inline": "0.5rem",
  "font-size": "1.25rem",
  "font-weight": "550",
} as const;

export default function Drill() {
  const [at, setAt] = createSignal("Menu");
  const [deeper, setDeeper] = createSignal(true);

  function go(name: string) {
    setDeeper(parentOf(name) === at());
    setAt(name);
  }

  const level = (name: string) => () => (
    <div data-group>
      <For each={wayTo(name)}>
        {(parent, depth) => (
          <Button
            variant="ghost"
            data-share={parent}
            aria-label={`Back from ${parent}`}
            style={{
              ...row,
              position: "relative",
              "margin-inline-start": `${depth()}rem`,
              color: "var(--fg-muted)",
            }}
            onClick={() => go(parentOf(parent)!)}
          >
            <Icon
              icon={CornerUpLeft}
              data-fresh={deeper() && parent === name ? "" : undefined}
              style={{ position: "absolute", "inset-inline-end": "100%" }}
            />
            {parent}
          </Button>
        )}
      </For>
      <For each={inside[name]}>
        {(item) => (
          <Button
            variant="ghost"
            data-share={item}
            style={{
              ...row,
              "margin-inline-start": `${wayTo(name).length}rem`,
            }}
            onClick={() => inside[item] && go(item)}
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
          "--morph-out-blur": "0px",
          "--morph-part": deeper() ? "9rem" : "0rem",
          "--morph-overflow": "visible",
        }}
        views={Object.fromEntries(
          Object.keys(inside).map((name) => [name, level(name)]),
        )}
      />
    </nav>
  );
}
