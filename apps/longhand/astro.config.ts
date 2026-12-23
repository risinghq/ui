import solid from "@astrojs/solid-js";
import { ui } from "@risinghq/ui/astro";
import { defineConfig, fontProviders } from "astro/config";

// The ui site serves this build under /longhand/. `cap browser check --serve`
// picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  base: "/longhand",
  trailingSlash: "always",
  outDir: "../site/dist/longhand",
  integrations: [solid(), ui()],
  fonts: [
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Figtree Variable",
      cssVariable: "--font-figtree",
      options: { package: "@fontsource-variable/figtree", file: "index.css" },
      weights: ["300 900"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Crimson Pro Variable",
      cssVariable: "--font-crimson",
      options: {
        package: "@fontsource-variable/crimson-pro",
        file: "index.css",
      },
      weights: ["200 900"],
      subsets: ["latin"],
      fallbacks: ["serif"],
    },
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Crimson Pro Variable",
      cssVariable: "--font-crimson",
      options: {
        package: "@fontsource-variable/crimson-pro",
        file: "wght-italic.css",
      },
      // Astro checks a set `styles` against index.css, whatever `file` says,
      // and warns that italic is missing. The file holds only italic faces.
      weights: ["200 900"],
      subsets: ["latin"],
      fallbacks: ["serif"],
    },
  ],
  server: { port: Number(process.env.PORT) || 5175 },
  vite: { server: { strictPort: !!process.env.PORT } },
  devToolbar: { enabled: false },
});
