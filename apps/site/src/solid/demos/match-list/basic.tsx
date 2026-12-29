import { MatchList } from "@risinghq/ui/solid/match-list";
import { createSignal } from "solid-js";

const FARES: [city: string, price: number][] = [
  ["Lanzarote", 68],
  ["New York", 312],
  ["Orlando", 364],
  ["Milan", 41],
  ["Singapore", 498],
  ["Toronto", 287],
  ["Atlanta", 341],
  ["Porto", 39],
  ["Casablanca", 84],
  ["Portland", 402],
  ["Málaga", 46],
  ["Auckland", 871],
  ["Lima", 520],
  ["Oslo", 57],
  ["Santiago", 610],
];

const OPTIONS = FARES.map(([city, price]) => ({
  value: city.toLowerCase().replace(" ", "-"),
  label: city,
  detail: `£${price}`,
}));

export default function Basic() {
  const [picked, setPicked] = createSignal("");
  const city = () => OPTIONS.find((option) => option.value === picked())?.label;

  return (
    <div style={{ width: "min(100%, 30rem)", "margin-inline": "auto" }}>
      <MatchList
        label="Fly to"
        options={OPTIONS}
        placeholder="la"
        countLabel={(count, query) =>
          query ? `${count} of ${OPTIONS.length}` : `${count} cities`
        }
        onPick={setPicked}
      />
      <p role="status" style={{ margin: "1rem 0 0", "min-height": "1.5em" }}>
        {city() && `Flying to ${city()}`}
      </p>
    </div>
  );
}
