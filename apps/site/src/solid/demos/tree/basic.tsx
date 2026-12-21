import { Tree } from "@risinghq/ui/solid/tree";

export default function Basic() {
  return (
    <Tree
      label="Project files"
      defaultExpanded={["src", "src/routes"]}
      defaultValue="src/routes/index.tsx"
      items={[
        {
          value: "src",
          label: "src",
          children: [
            {
              value: "src/routes",
              label: "routes",
              children: [
                { value: "src/routes/index.tsx", label: "index.tsx" },
                { value: "src/routes/orders.tsx", label: "orders.tsx" },
              ],
            },
            { value: "src/server.ts", label: "server.ts", detail: "4 KB" },
          ],
        },
        {
          value: "public",
          label: "public",
          children: [{ value: "public/robots.txt", label: "robots.txt" }],
        },
        { value: "package.json", label: "package.json", detail: "1 KB" },
      ]}
    />
  );
}
