import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { CornerUpLeft } from "lucide";
import { For, Show, createSignal } from "solid-js";

/** What each name opens. A name with no entry is a link. */
const inside: Record<string, string[]> = {
  Menu: ["Products", "Docs", "Company"],
  Products: ["Kitchen", "Garden", "Workshop"],
  Garden: ["Seeds", "Tools", "Pots"],
  Company: ["About", "Jobs"],
};

const row = {
  display: "flex",
  "align-items": "center",
  gap: "0.5rem",
  "padding-block": "0.25rem",
  "font-size": "1.5rem",
  "font-weight": "600",
} as const;

export default function Drill() {
  const [path, setPath] = createSignal(["Menu"]);
  const at = () => path().at(-1)!;

  const draw = (name: string) => () => (
    <div data-group style={{ width: "13rem" }}>
      <Show when={name !== "Menu"}>
        <button
          type="button"
          data-share={name}
          aria-label={`Back from ${name}`}
          style={{ ...row, color: "var(--fg-muted)" }}
          onClick={() => setPath((names) => names.slice(0, -1))}
        >
          {name} <Icon icon={CornerUpLeft} style={{ "font-size": "0.75em" }} />
        </button>
      </Show>
      <For each={inside[name]}>
        {(item) => (
          <button
            type="button"
            data-share={item}
            style={{
              ...row,
              "margin-inline-start": name === "Menu" ? "0" : "1rem",
            }}
            onClick={() => inside[item] && setPath((names) => [...names, item])}
          >
            {item}
          </button>
        )}
      </For>
    </div>
  );

  return (
    <nav aria-label="Shop" style={{ height: "11rem" }}>
      <Morph
        view={at()}
        style={{
          "--morph-x": "0",
          "--morph-y": "0",
          "--morph-stagger": "35ms",
        }}
        views={Object.fromEntries(
          Object.keys(inside).map((name) => [name, draw(name)]),
        )}
      />
    </nav>
  );
}
