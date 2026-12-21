import { Tree } from "@risinghq/ui/solid/tree";

const regions: Record<string, string[]> = {
  peru: ["Arequipa", "Cusco", "Lima"],
  chile: ["Antofagasta", "Santiago", "Valparaíso"],
};

const read = (country: string) =>
  new Promise<string[]>((resolve) => {
    setTimeout(() => resolve(regions[country] ?? []), 600);
  });

export default function Load() {
  return (
    <Tree
      label="Regions"
      items={[
        { value: "peru", label: "Peru", children: [] },
        { value: "chile", label: "Chile", children: [] },
      ]}
      load={async (country) =>
        (await read(country)).map((name) => ({ value: name, label: name }))
      }
    />
  );
}
