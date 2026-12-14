import { Combobox } from "@risinghq/ui/solid/combobox";

export default function Basic() {
  return (
    <Combobox
      label="Framework"
      placeholder="Pick a framework"
      options={["Astro", "Next.js", "Nuxt", "Remix", "SolidStart", "SvelteKit"]}
      empty="No framework matches."
    />
  );
}
